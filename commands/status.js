module.exports = {
    name: 'status',
    description: 'Show bot and Lavalink status',
    run: async (client, message) => {
        const node = client.manager.shoukaku.nodes.get('Node 1');
        const ping = client.ws.ping;
        const state = node ? (node.state === 1 ? 'Connected' : 'Disconnected') : 'Disconnected';
        
        message.reply(`**Bot Ping:** ${ping}ms\n**Lavalink Node:** ${state}`);
    }
};