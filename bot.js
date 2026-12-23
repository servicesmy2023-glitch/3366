bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;

  const texto = `👋 *Bem-vindo à Loja 3366!*

💰 Saldo: R$ 0,00
🆔 ID: \`${chatId}\`

🛒 *Clique no botão abaixo para ver os produtos*`;

  // Troca o link da foto pela sua imagem
  const foto = "https://i.imgur.com/exemplo.jpg"; // <- coloca aqui o link da sua mídia

  bot.sendPhoto(chatId, foto, {
    caption: texto,
    parse_mode: "Markdown",
    reply_markup: {
      inline_keyboard: [
        [{ text: "🛒 VER PRODUTOS", callback_data: "ver_produtos" }]
      ]
    }
  });
});

// QUANDO CLICAR NO BOTÃO ÚNICO
bot.on("callback_query", (q) => {
  if (q.data === "ver_produtos") {
    const chatId = q.message.chat.id;
    bot.sendMessage(chatId, `🛒 *NOSSOS PRODUTOS:*

📚 Ebook - R$ 47
🎮 BBS - R$ 25
❤️ Lik Oi - R$ 15
✨ Ju - R$ 30
🔥 Kks - R$ 20

Para comprar, mande o nome do produto aqui:`, {
      parse_mode: "Markdown"
    });
  }
});
