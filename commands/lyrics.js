module.exports = {
    name: 'lyrics',
    description: 'Get lyrics for the current song',
    run: async (client, message, args) => {
        const player = client.manager.players.get(message.guild.id);
        let title = args.join(' ');
        if (!title && player?.queue?.current) {
            title = player.queue.current.title;
        }
        if (!title) return message.reply('Please provide a song name or play a song.');

        try {
            const res = await fetch(`https://some-random-api.com/lyrics?title=${encodeURIComponent(title)}`);
            const data = await res.json();
            if (data.lyrics) {
                const chunks = data.lyrics.match(/[\s\S]{1,2000}/g) || [];
                for (const chunk of chunks) {
                    await message.reply({ embeds: [{ title: `Lyrics for ${title}`, description: chunk, color: 0x0099ff }] });
                }
            } else {
                message.reply('Lyrics not found.');
            }
        } catch (e) {
            message.reply('Error fetching lyrics. Try again later.');
        }
    }
};