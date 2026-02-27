const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
    name: 'queue',
    aliases: ['q'],
    description: 'Show the music queue with pagination',
    run: async (client, message, args) => {
        const player = client.manager.players.get(message.guild.id);
        if (!player || !player.queue.current) return message.reply('There is nothing playing.');

        const queue = player.queue;
        const totalPages = Math.ceil(queue.length / 10) || 1;
        const page = 1;

        const embed = generateQueueEmbed(player, page, totalPages);
        
        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('queue_prev_1').setLabel('Previous').setStyle(ButtonStyle.Secondary).setDisabled(true),
            new ButtonBuilder().setCustomId('queue_next_1').setLabel('Next').setStyle(ButtonStyle.Primary).setDisabled(totalPages <= 1)
        );

        const msg = await message.reply({ embeds: [embed], components: [row] });
        
        // Save message ID to player to handle pagination in interactionCreate
        player.data.queueMessageId = msg.id;
    }
};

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
        .setTitle(`🎶 Queue for ${player.guildId}`)
        .setDescription(queueString)
        .setFooter({ text: `Page ${page}/${totalPages} • Total Tracks: ${queue.length}` })
        .setColor('#0099ff');
}
