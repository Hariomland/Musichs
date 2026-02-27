const { Connectors } = require('shoukaku');
const { Kazagumo } = require('kazagumo');
const KazagumoSpotify = require('kazagumo-spotify');
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder } = require('discord.js');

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

        const embed = new EmbedBuilder()
            .setTitle('🎶 Now Playing')
            .setDescription(`[${track.title}](${track.uri})`)
            .setColor('#0099ff');
            
        if (track.thumbnail) embed.setThumbnail(track.thumbnail);

        const row1 = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder().setCustomId('pause_resume').setEmoji('⏯️').setStyle(ButtonStyle.Primary),
                new ButtonBuilder().setCustomId('skip').setEmoji('⏭️').setStyle(ButtonStyle.Secondary),
                new ButtonBuilder().setCustomId('stop').setEmoji('⏹️').setStyle(ButtonStyle.Danger),
                new ButtonBuilder().setCustomId('loop').setEmoji('🔁').setStyle(ButtonStyle.Secondary)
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
    });

    manager.on("playerEnd", async (player) => {
        const channel = client.channels.cache.get(player.textId);
        if (!channel) return;

        if (player.data && player.data.messageId) {
            try {
                const msg = await channel.messages.fetch(player.data.messageId);
                if (msg) await msg.delete();
            } catch (e) {}
        }
    });

    manager.on("playerEmpty", async (player) => {
        const channel = client.channels.cache.get(player.textId);
        
        if (player.data?.autoplay && player.queue.previous) {
            const previousTrack = player.queue.previous;
            if (previousTrack.uri.includes('youtube')) {
                const searchURI = `https://www.youtube.com/watch?v=${previousTrack.identifier}&list=RD${previousTrack.identifier}`;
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
        }

        if (channel) {
            const row = new ActionRowBuilder()
                .addComponents(
                    new StringSelectMenuBuilder()
                        .setCustomId('suggested')
                        .setPlaceholder('Queue ended. Select a suggested track:')
                        .addOptions([
                            { label: 'Lofi Hip Hop Radio', value: 'https://www.youtube.com/watch?v=jfKfPfyJRdk' },
                            { label: 'Chillhop Mix', value: 'https://www.youtube.com/watch?v=5qap5aO4i9A' },
                            { label: 'Synthwave Radio', value: 'https://www.youtube.com/watch?v=4xDzrCKCGlc' }
                        ])
                );
            channel.send({ content: 'Queue has ended.', components: [row] });
        }
        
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