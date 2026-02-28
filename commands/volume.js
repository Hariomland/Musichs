module.exports = {
    name: 'volume',
    aliases: ['v', 'vol'],
    description: 'Change the music volume (0-200)',
    run: async (client, message, args) => {
        const player = client.manager.players.get(message.guild.id);
        if (!player) return message.reply('No music playing.');

        const volume = Number(args[0]);
        if (isNaN(volume) || volume < 0 || volume > 200) return message.reply('Please provide a valid volume between 0 and 200.');

        player.setVolume(volume);
        message.reply(`Volume set to ${volume}%`);
    }
};