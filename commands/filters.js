module.exports = {
    name: 'filters',
    description: 'Set a filter: rap, pop, rock, lofi, bassboost, nightcore, clear, 8d, vaporwave, tremolo',
    run: async (client, message, args) => {
        const player = client.manager.players.get(message.guild.id);
        if (!player) return message.reply('No music playing.');
        const filter = args[0]?.toLowerCase();
        
        switch (filter) {
            case 'bassboost':
                player.shoukaku.setFilters({ equalizer: [{ band: 0, gain: 0.25 }, { band: 1, gain: 0.25 }, { band: 2, gain: 0.25 }] });
                break;
            case 'nightcore':
                player.shoukaku.setFilters({ timescale: { speed: 1.2, pitch: 1.2, rate: 1.0 } });
                break;
            case 'pop':
                player.shoukaku.setFilters({ equalizer: [{ band: 0, gain: 0.1 }, { band: 1, gain: 0.2 }, { band: 2, gain: 0.15 }] });
                break;
            case 'rap':
                player.shoukaku.setFilters({ equalizer: [{ band: 0, gain: 0.2 }, { band: 1, gain: 0.1 }, { band: 2, gain: 0.1 }] });
                break;
            case 'rock':
                player.shoukaku.setFilters({ equalizer: [{ band: 0, gain: 0.15 }, { band: 1, gain: 0.2 }, { band: 2, gain: 0.2 }] });
                break;
            case 'lofi':
                player.shoukaku.setFilters({ equalizer: [{ band: 0, gain: 0.1 }, { band: 1, gain: 0.1 }, { band: 2, gain: 0.1 }] });
                break;
            case '8d':
                player.shoukaku.setFilters({ rotation: { rotationHz: 0.2 } });
                break;
            case 'vaporwave':
                player.shoukaku.setFilters({ equalizer: [{ band: 1, gain: 0.3 }, { band: 0, gain: 0.3 }], timescale: { pitch: 0.5 } });
                break;
            case 'tremolo':
                player.shoukaku.setFilters({ tremolo: { depth: 0.3, frequency: 14.0 } });
                break;
            case 'clear':
                player.shoukaku.clearFilters();
                break;
            default:
                return message.reply('Invalid filter. Available: rap, pop, rock, lofi, bassboost, nightcore, 8d, vaporwave, tremolo, clear');
        }
        message.reply(`Applied filter: ${filter}`);
    }
};
