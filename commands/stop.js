module.exports = {
    name: 'stop',
    description: 'Stop the player',
    run: async (client, message, args) => {
        const player = client.manager.players.get(message.guild.id);
        if (!player) return message.reply('No music playing.');
        
        const { channel } = message.member.voice;
        if (!channel || channel.id !== player.voiceId) return message.reply('You are not in the same voice channel.');

        player.destroy();
        message.reply('Stopped the music and left the channel.');
    }
};
