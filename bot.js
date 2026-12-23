const { Telegraf } = require('telegraf');
const { Queue } = require('bullmq');
const IORedis = require('ioredis');

const bot = new Telegraf(process.env.TELEGRAM_TOKEN);

const MEU_ID = 8055064382;

const connection = new IORedis(process.env.REDIS_URL, {
  maxRetriesPerRequest: null
});
const queue = new Queue('3366-queue', { connection });

async function mandarFila(name, data) {
  await queue.add(name, data, {
    attempts: 5,
    backoff: { type: 'exponential', delay: 5000 }
  });
}

// TRAVA - SÓ VOCÊ USA
bot.use((ctx, next) => {
  if (ctx.from.id !== MEU_ID) {
    return ctx.reply('Você não tem acesso a esse bot.');
  }
  return next();
});

bot.start((ctx) => {
  ctx.reply('Bem-vindo ao 3366! 💰\n\nComandos:\n/pix 50 - enviar PIX de 50\n/saldo - ver seu saldo\n/saque 100 - pedir saque de 100');
});

bot.command('pix', async (ctx) => {
  const valor = ctx.message.text.split(' ')[1];
  if (!valor) return ctx.reply('Use assim: /pix 50');
  await mandarFila('enviar-pix', { userId: ctx.from.id, valor: Number(valor) });
  ctx.reply(`PIX de R$ ${valor} jogado na fila! Vou processar agora...`);
});

bot.command('saque', async (ctx) => {
  const valor = ctx.message.text.split(' ')[1];
  if (!valor) return ctx.reply('Use assim: /saque 100');
  await mandarFila('saque', { userId: ctx.from.id, valor: Number(valor) });
  ctx.reply(`Saque de R$ ${valor} jogado na fila!`);
});

bot.command('saldo', async (ctx) => {
  await mandarFila('atualizar-carteira', { userId: ctx.from.id });
  ctx.reply('Consultando seu saldo...');
});

bot.launch();
console.log('Bot Telegram 3366 rodando...');
