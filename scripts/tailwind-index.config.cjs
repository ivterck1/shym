module.exports = { content: ["./index.html","./js/site.js"], ...{
            theme: {
                extend: {
                    colors: {
                        lux: {
                            black: '#000000',       // Negro Puro
                            charcoal: '#0a0a0a',    // Casi negro
                            gold: '#D4AF37',        // Dorado Playboy
                            goldLight: '#F3E5AB',   // Brillo dorado
                            red: '#B30000',         // Rojo Original (Vogue Red)
                            silver: '#CCCCCC',      // Texto secundario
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
                        'sharp-gold': '5px 5px 0px 0px #D4AF37', 
                    },
                    animation: {
                        'marquee': 'marquee 25s linear infinite',
                    },
                    keyframes: {
                        marquee: {
                            '0%': { transform: 'translateX(0%)' },
                            '100%': { transform: 'translateX(-100%)' },
                        }
                    }
                }
            }
        } };
