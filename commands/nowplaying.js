const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'nowplaying',
    aliases: ['np'],
    description: 'Show currently playing song',
    run: async (client, message, args) => {
        const player = client.manager.players.get(message.guild.id);
        if (!player || !player.queue.current) return message.reply('There is nothing playing.');

        const track = player.queue.current;
        const embed = new EmbedBuilder()
            .setTitle('🎶 Now Playing')
            .setDescription(`[${track.title}](${track.uri})\n\nRequested by: ${track.requester}`)
            .setColor('#0099ff');
            
        if (track.thumbnail) embed.setThumbnail(track.thumbnail);

        message.reply({ embeds: [embed] });
    }
};
