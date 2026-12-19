module.exports = { content: ["./aviso-privacidad.html"], ...{
      theme: {
        extend: {
          colors: {
            lux: {
              black: '#000000',
              charcoal: '#0a0a0a',
              gold: '#D4AF37',
              goldLight: '#F3E5AB',
              red: '#B30000',
              silver: '#CCCCCC',
              white: '#FFFFFF'
            }
          },
          fontFamily: {
            sans: ['Montserrat', 'sans-serif'],
            serif: ['Prata', 'serif'],
          },
          letterSpacing: {
            'editorial': '0.25em',
            'mega': '0.5em',
          },
          boxShadow: {
            'glow-gold': '0 0 20px rgba(212, 175, 55, 0.2)',
            'glow-red': '0 0 20px rgba(179, 0, 0, 0.3)',
          }
        }
      }
    } };
