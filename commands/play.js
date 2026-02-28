module.exports = {
    name: 'play',
    aliases: ['p'],
    description: 'Play a song or playlist',
    run: async (client, message, args) => {
        const query = args.join(' ');
        if (!query) return message.reply('Please provide a search query or URL!');

        const { channel } = message.member.voice;
        if (!channel) return message.reply('You need to join a voice channel first!');

        const permissions = channel.permissionsFor(client.user);
        if (!permissions.has('Connect')) return message.reply('I do not have permission to connect to your voice channel!');
        if (!permissions.has('Speak')) return message.reply('I do not have permission to speak in your voice channel!');

        const node = client.manager.shoukaku.options.nodeResolver(client.manager.shoukaku.nodes);
        if (!node) return message.reply('No Lavalink nodes are available right now! Please try again later.');

        let player = client.manager.players.get(message.guild.id);
        if (!player) {
            player = await client.manager.createPlayer({
                guildId: message.guild.id,
                textId: message.channel.id,
                voiceId: channel.id,
                volume: 100
            });
        }

        const res = await client.manager.search(query, { requester: message.author });
        if (!res || !res.tracks.length) return message.reply('No results found!');

        if (res.type === 'PLAYLIST') {
            for (let track of res.tracks) player.queue.add(track);
            message.reply(`🎵 Added **${res.tracks.length} tracks** from playlist **${res.playlistName || 'Unknown'}** to begin playing.`);
        } else {
            player.queue.add(res.tracks[0]);
            
            function formatTime(ms) {
                if (!ms || isNaN(ms)) return '00:00';
                const seconds = Math.floor((ms / 1000) % 60);
                const minutes = Math.floor((ms / (1000 * 60)) % 60);
                return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            }

            message.reply(`🎵 Added **${res.tracks[0].title}** \`(${formatTime(res.tracks[0].length)})\` to begin playing.`);
        }

        if (!player.playing && !player.paused) player.play();
    }
};
