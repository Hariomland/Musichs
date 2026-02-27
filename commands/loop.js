module.exports = {
    name: 'loop',
    aliases: ['l'],
    description: 'Loop off/track/queue',
    run: async (client, message, args) => {
        const player = client.manager.players.get(message.guild.id);
        if (!player) return message.reply('No music playing.');
        const loopMode = args[0] || (player.loop === 'none' ? 'track' : player.loop === 'track' ? 'queue' : 'none');
        if (['none', 'track', 'queue'].includes(loopMode)) {
            player.setLoop(loopMode);
            message.reply(`Loop set to ${loopMode}.`);
        } else {
            message.reply('Invalid loop mode. Use: none, track, queue');
        }
    }
};