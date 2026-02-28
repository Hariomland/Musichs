const { Events, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

function generateQueueEmbed(player, page, totalPages) {
    const queue = player.queue;
    const start = (page - 1) * 10;
    const end = start + 10;
    const tracks = queue.slice(start, end);

    let queueString = `**Now Playing:** [${queue.current.title}](${queue.current.uri})\n\n`;

    if (queue.length > 0) {
        queueString += '**Up Next:**\n';
        tracks.forEach((track, index) => {
            queueString += `${start + index + 1}. [${track.title}](${track.uri})\n`;
        });
    } else {
        queueString += '*No more tracks in queue.*';
    }

    return new EmbedBuilder()
        .setTitle(`🎶 Queue`)
        .setDescription(queueString)
        .setFooter({ text: `Page ${page}/${totalPages} • Total Tracks: ${queue.length}` })
        .setColor('#2b2d31');
}

module.exports = {
    name: Events.InteractionCreate,
    async execute(interaction, client) {
        if (interaction.isChatInputCommand()) {
            const command = client.commands.get(interaction.commandName);
            if (!command) return;
            try {
                const mockMessage = {
                    author: interaction.user,
                    member: interaction.member,
                    guild: interaction.guild,
                    channel: interaction.channel,
                    reply: (content) => interaction.reply(content)
                };
                
                let args = [];
                if (interaction.options.data.length) {
                    args = interaction.options.data.map(opt => opt.value);
                }
                
                await command.run(client, mockMessage, args);
            } catch (error) {
                console.error(error);
                if (interaction.replied || interaction.deferred) {
                    await interaction.followUp({ content: 'There was an error executing this command!', ephemeral: true });
                } else {
                    await interaction.reply({ content: 'There was an error executing this command!', ephemeral: true });
                }
            }
            return;
        }

        if (interaction.isButton()) {
            const player = client.manager.players.get(interaction.guildId);
            if (!player) return interaction.reply({ content: 'No music playing.', ephemeral: true });

            if (interaction.customId === 'pause_resume') {
                player.pause(!player.paused);
                await interaction.reply({ content: player.paused ? 'Paused' : 'Resumed', ephemeral: true });
            } else if (interaction.customId === 'skip') {
                player.skip();
                await interaction.reply({ content: 'Skipped', ephemeral: true });
            } else if (interaction.customId === 'previous') {
                if (!player.queue.previous) return interaction.reply({ content: 'No previous track found.', ephemeral: true });
                player.queue.unshift(player.queue.previous);
                player.skip();
                await interaction.reply({ content: 'Playing previous track', ephemeral: true });
            } else if (interaction.customId === 'stop') {
                player.destroy();
                await interaction.reply({ content: 'Stopped', ephemeral: true });
            } else if (interaction.customId === 'loop') {
                const loopMode = player.loop === 'track' ? 'queue' : player.loop === 'queue' ? 'none' : 'track';
                player.setLoop(loopMode);
                await interaction.reply({ content: `Loop set to: ${loopMode}`, ephemeral: true });
            } else if (interaction.customId === 'shuffle') {
                player.queue.shuffle();
                await interaction.reply({ content: 'Queue Shuffled', ephemeral: true });
            } else if (interaction.customId === 'voldown') {
                const newVol = Math.max(0, Math.round(player.volume * 100) - 10);
                player.setVolume(newVol);
                await interaction.reply({ content: `Volume decreased to ${newVol}%`, ephemeral: true });
            } else if (interaction.customId === 'volup') {
                const newVol = Math.min(200, Math.round(player.volume * 100) + 10);
                player.setVolume(newVol);
                await interaction.reply({ content: `Volume increased to ${newVol}%`, ephemeral: true });
            } else if (interaction.customId === 'autoplay') {
                player.data = player.data || {};
                player.data.autoplay = !player.data.autoplay;
                await interaction.reply({ content: `Autoplay is now ${player.data.autoplay ? 'enabled' : 'disabled'}`, ephemeral: true });
            } else if (interaction.customId === 'queue') {
                const totalPages = Math.ceil(player.queue.length / 10) || 1;
                const embed = generateQueueEmbed(player, 1, totalPages);
                const row = new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId(`queue_prev_1`).setLabel('Previous').setStyle(ButtonStyle.Secondary).setDisabled(true),
                    new ButtonBuilder().setCustomId(`queue_next_1`).setLabel('Next').setStyle(ButtonStyle.Primary).setDisabled(1 >= totalPages)
                );
                await interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
            } else if (interaction.customId.startsWith('queue_')) {
                const action = interaction.customId.split('_')[1];
                let page = parseInt(interaction.customId.split('_')[2]);
                
                const totalPages = Math.ceil(player.queue.length / 10) || 1;
                
                if (action === 'next') page++;
                if (action === 'prev') page--;
                
                if (page < 1) page = 1;
                if (page > totalPages) page = totalPages;

                const embed = generateQueueEmbed(player, page, totalPages);
                
                const row = new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId(`queue_prev_${page}`).setLabel('Previous').setStyle(ButtonStyle.Secondary).setDisabled(page <= 1),
                    new ButtonBuilder().setCustomId(`queue_next_${page}`).setLabel('Next').setStyle(ButtonStyle.Primary).setDisabled(page >= totalPages)
                );

                await interaction.update({ embeds: [embed], components: [row] });
            }
        }

        if (interaction.isStringSelectMenu()) {
            const player = client.manager.players.get(interaction.guildId);
            
            if (interaction.customId === 'filters') {
                if (!player) return interaction.reply({ content: 'No music playing.', ephemeral: true });
                const filter = interaction.values[0];
                
                // Use shoukaku.player.setFilters or kazagumo player.filter
                // Kazagumo provides a wrapper around shoukaku filters
                if (filter === 'clear') {
                    player.filter.clear();
                } else if (filter === 'bassboost') {
                    player.filter.setEqualizer([{ band: 0, gain: 0.25 }, { band: 1, gain: 0.25 }, { band: 2, gain: 0.25 }]);
                } else if (filter === 'nightcore') {
                    player.filter.setTimescale({ speed: 1.2, pitch: 1.2, rate: 1.0 });
                } else if (filter === 'rap') {
                    player.filter.setEqualizer([{ band: 0, gain: 0.2 }, { band: 1, gain: 0.1 }, { band: 2, gain: 0.1 }]);
                } else if (filter === 'pop') {
                    player.filter.setEqualizer([{ band: 0, gain: 0.1 }, { band: 1, gain: 0.2 }, { band: 2, gain: 0.15 }]);
                } else if (filter === 'rock') {
                    player.filter.setEqualizer([{ band: 0, gain: 0.15 }, { band: 1, gain: 0.2 }, { band: 2, gain: 0.2 }]);
                } else if (filter === 'lofi') {
                    player.filter.setEqualizer([{ band: 0, gain: 0.1 }, { band: 1, gain: 0.1 }, { band: 2, gain: 0.1 }]);
                } else if (filter === '8d') {
                    player.filter.setRotation({ rotationHz: 0.2 });
                } else if (filter === 'vaporwave') {
                    player.filter.setEqualizer([{ band: 1, gain: 0.3 }, { band: 0, gain: 0.3 }]);
                    player.filter.setTimescale({ pitch: 0.5 });
                } else if (filter === 'tremolo') {
                    player.filter.setTremolo({ depth: 0.3, frequency: 14.0 });
                }
                await interaction.reply({ content: `Applied filter: ${filter}`, ephemeral: true });
            }
            
            if (interaction.customId === 'suggested') {
                const url = interaction.values[0];
                let p = player;
                if (!p) {
                    const memberChannel = interaction.member.voice.channel;
                    if (!memberChannel) return interaction.reply({ content: 'Join a VC first!', ephemeral: true });
                    p = await client.manager.createPlayer({
                        guildId: interaction.guildId,
                        textId: interaction.channelId,
                        voiceId: memberChannel.id,
                        volume: 100
                    });
                }
                const res = await client.manager.search(url, { requester: interaction.user });
                if (res.tracks.length) {
                    p.queue.add(res.tracks[0]);
                    if (!p.playing && !p.paused) p.play();
                    await interaction.reply({ content: `🎵 Added suggested track to queue.`, ephemeral: true });
                } else {
                    await interaction.reply({ content: `Could not load suggested track.`, ephemeral: true });
                }
            }
        }
    }
};
