const { Connectors } = require('shoukaku');
const { Kazagumo } = require('kazagumo');
const KazagumoSpotify = require('kazagumo-spotify');
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder } = require('discord.js');

function formatTime(ms) {
    if (!ms || isNaN(ms)) return '00:00';
    const seconds = Math.floor((ms / 1000) % 60);
    const minutes = Math.floor((ms / (1000 * 60)) % 60);
    const hours = Math.floor(ms / (1000 * 60 * 60));
    return hours > 0 ? `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}` : `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function createProgressBar(current, total, length = 15) {
    if (total === 0) return '▬'.repeat(length);
    const progress = Math.round((current / total) * length);
    const p = Math.max(0, Math.min(length, progress));
    return '▬'.repeat(p) + '🎵' + '▬'.repeat(length - p);
}

function buildEmbed(player, track) {
    const position = player.position || 0;
    const duration = track.length || 0;
    const isStream = track.isStream;
    const progress = isStream ? 'LIVE' : createProgressBar(position, duration, 15);
    const posStr = isStream ? 'LIVE' : formatTime(position);
    const durStr = isStream ? 'LIVE' : formatTime(duration);

    let requesterStr = track.requester ? `<@${track.requester.id || track.requester}>` : 'Unknown';

    const embed = new EmbedBuilder()
        .setTitle('🎶 Now Playing')
        .setDescription(`**[${track.title}](${track.uri})**`)
        .addFields(
            { name: '👤 Author', value: track.author || 'Unknown', inline: true },
            { name: '⏱️ Duration', value: durStr, inline: true },
            { name: '🎧 Requester', value: requesterStr, inline: true },
            { name: '💿 Progress Bar', value: `\`${posStr}\` ${progress} \`${durStr}\``, inline: false }
        )
        .setFooter({ text: `Volume: ${player.volume * 100}% | Loop: ${player.loop} | Autoplay: ${player.data?.autoplay ? 'On' : 'Off'} | Live Updates: 🎵` })
        .setColor('#0099ff');
        
    if (track.thumbnail) embed.setThumbnail(track.thumbnail);
    return embed;
}

module.exports = (client) => {
    const Nodes = [{
        name: 'Node 1',
        url: `${process.env.LAVALINK_HOST}:${process.env.LAVALINK_PORT}`,
        auth: process.env.LAVALINK_PASSWORD,
        secure: false
    }];

    const plugins = [];
    if (process.env.SPOTIFY_CLIENT_ID && process.env.SPOTIFY_CLIENT_SECRET) {
        plugins.push(new KazagumoSpotify({
            clientId: process.env.SPOTIFY_CLIENT_ID,
            clientSecret: process.env.SPOTIFY_CLIENT_SECRET,
            playlistPageLimit: 5,
            albumPageLimit: 5,
            searchLimit: 10,
        }));
    }

    const manager = new Kazagumo({
        defaultSearchEngine: "youtube",
        plugins: plugins,
        send: (guildId, payload) => {
            const guild = client.guilds.cache.get(guildId);
            if (guild) guild.shard.send(payload);
        }
    }, new Connectors.DiscordJS(client), Nodes);

    manager.shoukaku.on('ready', (name) => console.log(`Lavalink ${name}: Ready!`));
    manager.shoukaku.on('error', (name, error) => console.error(`Lavalink ${name}: Error \n`, error));

    manager.on("playerStart", async (player, track) => {
        const channel = client.channels.cache.get(player.textId);
        if (!channel) return;

        const embed = buildEmbed(player, track);

        const row1 = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder().setCustomId('pause_resume').setEmoji('⏯️').setStyle(ButtonStyle.Secondary),
                new ButtonBuilder().setCustomId('skip').setEmoji('⏭️').setStyle(ButtonStyle.Secondary),
                new ButtonBuilder().setCustomId('stop').setEmoji('⏹️').setStyle(ButtonStyle.Danger),
                new ButtonBuilder().setCustomId('loop').setEmoji('🔁').setStyle(ButtonStyle.Secondary),
                new ButtonBuilder().setCustomId('shuffle').setEmoji('🔀').setStyle(ButtonStyle.Secondary)
            );

        const row2 = new ActionRowBuilder()
            .addComponents(
                new StringSelectMenuBuilder()
                    .setCustomId('filters')
                    .setPlaceholder('Select Audio Filter')
                    .addOptions([
                        { label: 'None', value: 'clear' },
                        { label: 'Bassboost', value: 'bassboost' },
                        { label: 'Nightcore', value: 'nightcore' },
                        { label: 'Rap', value: 'rap' },
                        { label: 'Pop', value: 'pop' },
                        { label: 'Rock', value: 'rock' },
                        { label: 'Lofi', value: 'lofi' }
                    ])
            );
            
        const row3 = new ActionRowBuilder()
            .addComponents(
                new StringSelectMenuBuilder()
                    .setCustomId('quality')
                    .setPlaceholder('Select Audio Quality')
                    .addOptions([
                        { label: 'Normal Quality (Default)', value: 'normal' },
                        { label: 'High Quality (1080p equivalent)', value: 'high' }
                    ])
            );

        const msg = await channel.send({ embeds: [embed], components: [row1, row2, row3] });
        player.data = { ...player.data, messageId: msg.id };

        // Real-time UI progress bar updates
        if (player.data.updateInterval) clearInterval(player.data.updateInterval);
        player.data.updateInterval = setInterval(async () => {
            if (!player.playing || player.paused || !player.queue.current) return;
            try {
                const m = await channel.messages.fetch(player.data.messageId).catch(() => null);
                if (m) {
                    await m.edit({ embeds: [buildEmbed(player, player.queue.current)] }).catch(() => null);
                } else {
                    clearInterval(player.data.updateInterval);
                }
            } catch (e) {
                clearInterval(player.data.updateInterval);
            }
        }, 10000); // Updates every 10 seconds
    });

    manager.on("playerEnd", async (player) => {
        if (player.data?.updateInterval) clearInterval(player.data.updateInterval);

        const channel = client.channels.cache.get(player.textId);
        if (!channel) return;

        if (player.data && player.data.messageId) {
            try {
                const msg = await channel.messages.fetch(player.data.messageId).catch(() => null);
                if (msg) await msg.delete().catch(() => null);
            } catch (e) {}
        }
    });

    manager.on("playerEmpty", async (player) => {
        if (player.data?.updateInterval) clearInterval(player.data.updateInterval);

        const channel = client.channels.cache.get(player.textId);
        
        // Autoplay Logic - Better search handling
        if (player.data?.autoplay && player.queue.previous) {
            const previousTrack = player.queue.previous;
            let searchURI = `ytsearch:${previousTrack.author} ${previousTrack.title} audio`;
            
            if (previousTrack.uri.includes('youtube')) {
                searchURI = `https://www.youtube.com/watch?v=${previousTrack.identifier}&list=RD${previousTrack.identifier}`;
            }

            const res = await manager.search(searchURI);
            if (res && res.tracks.length) {
                const nextTrack = res.tracks.find(t => t.identifier !== previousTrack.identifier) || res.tracks[0];
                if (nextTrack) {
                    player.queue.add(nextTrack);
                    player.play();
                    if (channel) channel.send(`Autoplaying related track: **${nextTrack.title}**`);
                    return;
                }
            }
        }

        // Suggestion Tracks UI Menu
        if (channel) {
            const row = new ActionRowBuilder()
                .addComponents(
                    new StringSelectMenuBuilder()
                        .setCustomId('suggested')
                        .setPlaceholder('Suggested Tracks!')
                        .addOptions([
                            { label: 'Lofi Hip Hop Radio', value: 'https://www.youtube.com/watch?v=jfKfPfyJRdk', description: 'Beats to relax/study to', emoji: '🎵' },
                            { label: 'Chillhop Mix', value: 'https://www.youtube.com/watch?v=5qap5aO4i9A', description: 'Relaxing chillhop', emoji: '☕' },
                            { label: 'Synthwave Radio', value: 'https://www.youtube.com/watch?v=4xDzrCKCGlc', description: 'Retrowave / Synthwave mix', emoji: '🌌' },
                            { label: 'Bollywood Hits', value: 'https://www.youtube.com/watch?v=1sQGeE2qJ58', description: 'Latest Bollywood hits', emoji: '🎬' },
                            { label: 'Punjabi Songs', value: 'https://www.youtube.com/watch?v=y1ybhD3Xg38', description: 'Popular Punjabi tracks', emoji: '🕺' }
                        ])
                );
            channel.send({ content: 'Queue has ended. Select a track to play next:', components: [row] });
        }
        
        // 24/7 Mode check
        if (!player.data?.stay247) {
            setTimeout(() => {
                const p = manager.players.get(player.guildId);
                if (p && !p.playing && !p.data?.stay247) {
                    p.destroy();
                }
            }, 60000); 
        }
    });

    return manager;
};
