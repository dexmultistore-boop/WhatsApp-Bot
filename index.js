const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, jidNormalizedUser, downloadMediaMessage } = require('@whiskeysockets/baileys');
const { Telegraf } = require('telegraf');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const pino = require('pino');
const yts = require('yt-search');
const { execSync } = require('child_process');

const BOT_TOKEN = '9279645297:AAHcPkCpczwHjvYp3PZKqsF3LeOWnCKWznc';
const OWNER_ID = 8526736623;
const GROUP_ID = '-1003722953268';
const CHANNEL_LINK = 'https://t.me/Dex_Multi_Store';
const PAIR_GROUP_LINK = 'https://t.me/yeakub_whats_app_pair_bot';
const OWNER_NUMBER = '8801733041544';

const MEDIA_DIR = path.join(__dirname, 'media');
const TMP_DIR = path.join(__dirname, 'tmp');
const MENU_MEDIA_FILE = path.join(__dirname, 'menu_media.json');
const STATE_FILE = path.join(__dirname, 'bot_state.json');
const PAIR_FILE = path.join(__dirname, 'pending_pairs.json');

[MEDIA_DIR, TMP_DIR].forEach(d => { if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true }); });
const loadJSON = (f, d = {}) => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : d;
const saveJSON = (f, d) => fs.writeFileSync(f, JSON.stringify(d, null, 2));
const sleep = ms => new Promise(r => setTimeout(r, ms));

const state = loadJSON(STATE_FILE, {
    selfMode: false, prefix: '.', channel: null, anticall: false,
    anti: {}, autoreactMode: 'off',
    alwaysOnline: false, autoTyping: false, autoRecording: false,
    autoRead: false, ghostTyping: false,
    stickers: [], welcomes: {}, goodbyes: {}, gstatusAll: {},
    timegrp: {}, savedMsgs: []
});
const saveState = () => saveJSON(STATE_FILE, state);

let pendingPairs = loadJSON(PAIR_FILE, {});
const savePending = () => saveJSON(PAIR_FILE, pendingPairs);

const sessions = {};
const bot = new Telegraf(BOT_TOKEN);

// ========== বিশাল বড় মেনু (লিংক উপরে) ==========
function getMenuText() {
    return `*╭━━〔 ʏᴇᴀᴋᴜʙ ᴍᴅ ʟɪᴛᴇ 〕━━┈⊷*
*┃ ᴏᴡɴᴇʀ : _𝐘 𝐄 𝐀 — ا 𝐊 𝐔 𝐁_*
*┃ ʀᴜɴᴛɪᴍᴇ : ${Math.floor(process.uptime())}s*
*┃ ᴩʀᴇꜰɪx : _[ ${state.prefix} ]_*
*┃ ᴄʜᴀɴɴᴇʟ : ${CHANNEL_LINK}*
*┃ ɢʀᴏᴜᴘ : ${PAIR_GROUP_LINK}*
*╰━━━━━━━━━━━━━━┈⊷*

*╭━━〔 OWNER / CONTROL 〕━━┈⊷*
> ${state.prefix}owner
> ${state.prefix}self
> ${state.prefix}public
> ${state.prefix}prefix
> ${state.prefix}setchannel
> ${state.prefix}anticall
> ${state.prefix}promoteme
> ${state.prefix}online / ${state.prefix}offline

*╭━━〔 PROFILE / TG 〕━━┈⊷*
> ${state.prefix}getpp
> ${state.prefix}setpp
> ${state.prefix}fullpp
> ${state.prefix}tginfo
> ${state.prefix}numinfo
> ${state.prefix}vv
> ${state.prefix}save
> ${state.prefix}get
> ${state.prefix}checkraw
> ${state.prefix}checkmsg

*╭━━〔 GROUP MANAGEMENT 〕━━┈⊷*
> ${state.prefix}hidetag
> ${state.prefix}antimention
> ${state.prefix}antitag
> ${state.prefix}antibot
> ${state.prefix}antisticker
> ${state.prefix}antilink
> ${state.prefix}antipromote
> ${state.prefix}antidemote
> ${state.prefix}gevent
> ${state.prefix}welcome
> ${state.prefix}goodbye
> ${state.prefix}tagall
> ${state.prefix}kick
> ${state.prefix}kickall
> ${state.prefix}promote
> ${state.prefix}demote
> ${state.prefix}mute
> ${state.prefix}unmute
> ${state.prefix}setgname
> ${state.prefix}setgpp
> ${state.prefix}gstatus

*╭━━〔 AUTO FEATURES 〕━━┈⊷*
> ${state.prefix}autoreact
> ${state.prefix}autostatus
> ${state.prefix}alwaysonline

*╭━━〔 MEDIA / DOWNLOAD 〕━━┈⊷*
> ${state.prefix}play
> ${state.prefix}song
> ${state.prefix}play2
> ${state.prefix}vplay
> ${state.prefix}vsong
> ${state.prefix}fb
> ${state.prefix}ig
> ${state.prefix}tiktok
> ${state.prefix}ytmp4
> ${state.prefix}ytvideo

*╭━━〔 CONVERT / FUN 〕━━┈⊷*
> ${state.prefix}tosticker
> ${state.prefix}ptv
> ${state.prefix}stmaker
> ${state.prefix}brat
> ${state.prefix}topt
> ${state.prefix}tts
> ${state.prefix}tg
> ${state.prefix}font
> ${state.prefix}wget
> ${state.prefix}webss

*╭━━〔 STATUS POSTER 〕━━┈⊷*
> ${state.prefix}status
> ${state.prefix}delstatus
> ${state.prefix}mystatus
> ${state.prefix}setbio

*╭━━〔 AI / TOOLS 〕━━┈⊷*
> ${state.prefix}gpt
> ${state.prefix}ai
> ${state.prefix}ping
> ${state.prefix}ping2
> ${state.prefix}runtime
> ${state.prefix}device
> ${state.prefix}repair

*╭━━〔 EXTRA / OWNER 〕━━┈⊷*
> ${state.prefix}spam
> ${state.prefix}savemsg
> ${state.prefix}delmsg
> ${state.prefix}porn
> ${state.prefix}pornvid

*╭━━〔 ANTI SYSTEM 〕━━┈⊷*
> ${state.prefix}antidelete
> ${state.prefix}antiedit
> ${state.prefix}antimedia
> ${state.prefix}antivideo
> ${state.prefix}antispam
> ${state.prefix}antibadword
> ${state.prefix}antigstatus

*╭━━〔 GROUP ADMIN TOOLS 〕━━┈⊷*
> ${state.prefix}add
> ${state.prefix}massadd
> ${state.prefix}open
> ${state.prefix}close
> ${state.prefix}invite
> ${state.prefix}kick2
> ${state.prefix}kickadmin
> ${state.prefix}kickalladmin
> ${state.prefix}dadmins
> ${state.prefix}demoteadmins
> ${state.prefix}tagadmins
> ${state.prefix}del
> ${state.prefix}delete
> ${state.prefix}listgc
> ${state.prefix}gmsg
> ${state.prefix}gtmsg

*╭━━〔 TAG / MENTION 〕━━┈⊷*
> ${state.prefix}mention
> ${state.prefix}admention
> ${state.prefix}mtag
> ${state.prefix}masktag
> ${state.prefix}ptag
> ${state.prefix}stag
> ${state.prefix}tagme
> ${state.prefix}ship

*╭━━〔 AUDIO EFFECTS 〕━━┈⊷*
> ${state.prefix}bass
> ${state.prefix}deep
> ${state.prefix}reverse
> ${state.prefix}slow
> ${state.prefix}tempo
> ${state.prefix}nightcore
> ${state.prefix}smooth
> ${state.prefix}echo
> ${state.prefix}robot
> ${state.prefix}chipmunk
> ${state.prefix}dark
> ${state.prefix}blown
> ${state.prefix}reverb
> ${state.prefix}vapor
> ${state.prefix}treble
> ${state.prefix}earrape
> ${state.prefix}8d
> ${state.prefix}distort
> ${state.prefix}karaoke
> ${state.prefix}flanger
> ${state.prefix}gate
> ${state.prefix}phaser
> ${state.prefix}chorus

*╭━━〔 CHANNEL TOOLS 〕━━┈⊷*
> ${state.prefix}chid
> ${state.prefix}reactch

*╭━━━━━━━━━━━━┈⊷*
  *_ʏᴇᴀᴋᴜʙ @ ᴍɪɴɪ ʙᴏᴛ_*
*╰━━━━━━━━━━━━┈⊷*`;
}

// ========== TG helpers ==========
function mkKb(extra = []) {
    return { inline_keyboard: [...extra, [
        { text: '📢 Telegram Channel', url: CHANNEL_LINK },
        { text: '👥 Pair Group', url: PAIR_GROUP_LINK }
    ]] };
}

async function tgReply(ctx, text, kb, useMedia = true) {
    const opts = { parse_mode: 'Markdown', reply_markup: kb || mkKb() };
    if (useMedia) {
        const mm = loadJSON(MENU_MEDIA_FILE, { type: null, path: null });
        try {
            if (mm.path && fs.existsSync(mm.path) && mm.type === 'photo')
                return await ctx.replyWithPhoto({ source: mm.path }, { caption: text, ...opts });
            if (mm.path && fs.existsSync(mm.path) && mm.type === 'video')
                return await ctx.replyWithVideo({ source: mm.path }, { caption: text, ...opts });
        } catch (e) {}
    }
    try { return await ctx.reply(text, opts); }
    catch (e) { try { return await ctx.reply(text.replace(/[*_`\[\]]/g, ''), { reply_markup: kb || mkKb() }); } catch (e2) { return null; } }
}

// ========== TG welcome ==========
bot.on('new_chat_members', async (ctx) => {
    const botAdded = ctx.message.new_chat_members.some(m => m.id === bot.botInfo.id);
    if (botAdded) {
        const gid = String(ctx.chat.id);
        if (gid !== GROUP_ID) {
            try {
                await bot.telegram.sendMessage(OWNER_ID, `⚠️ *বট নতুন গ্রুপে অ্যাড হয়েছে!*\n\n📌 Name: ${ctx.chat.title || 'Unknown'}\n🆔 ID: \`${gid}\`\n\n❌ অনুমোদিত গ্রুপ নয় - লিভ নিচ্ছে...`, { parse_mode: 'Markdown' });
            } catch (e) {}
            try { await ctx.reply(`⛔ এই বট শুধুমাত্র অনুমোদিত গ্রুপে কাজ করে।\n\nGroup ID: \`${gid}\`\n\nলিভ নিচ্ছি...`, { parse_mode: 'Markdown' }); } catch (e) {}
            await sleep(3000);
            try { await ctx.leaveChat(); } catch (e) {}
            return;
        }
    }
    for (const member of ctx.message.new_chat_members) {
        if (member.id === bot.botInfo.id) continue;
        await tgReply(ctx, `✨ *WELCOME TO YEAKUB MD BOT* ✨\n\n👤 *Name:* ${member.first_name}\n🆔 *ID:* \`${member.id}\`\n\n📌 *How to connect?*\n1. Type: \`/pair +88017XXXXXXXX\`\n2. Get code from bot.\n3. WhatsApp → Linked Devices → Link with phone number.\n\n🎉 Thank you!`);
    }
});

bot.start(async (ctx) => {
    await tgReply(ctx, `👋 *WELCOME TO YEAKUB MD BOT*\n\n🤖 Connect your WhatsApp:\n\`/pair 8801733041544\`\n\n⚠️ _Use command in group only_`);
});

// ========== Pair ==========
async function cleanPairMsgs(phone) {
    const pp = pendingPairs[phone];
    if (!pp) return;
    if (pp.statusId) { try { await bot.telegram.deleteMessage(pp.chatId, pp.statusId); } catch (e) {} }
    if (pp.codeId) { try { await bot.telegram.deleteMessage(pp.chatId, pp.codeId); } catch (e) {} }
    delete pendingPairs[phone];
    savePending();
}

async function handleConnect(phone, sock) {
    sessions[phone] = { sock, phone };
    attachWA(sock, phone);
    console.log(`✅ WA connected: ${phone}`);
    const pp = pendingPairs[phone];
    if (!pp) return;
    const { chatId } = pp;
    if (pp.statusId) { try { await bot.telegram.deleteMessage(chatId, pp.statusId); } catch (e) {} }
    if (pp.codeId) { try { await bot.telegram.deleteMessage(chatId, pp.codeId); } catch (e) {} }
    delete pendingPairs[phone];
    savePending();

    const okTxt = `✅ *WHATSAPP CONNECTED!*\n\n📱 \`${phone}\`\n🟢 *ONLINE*`;
    try {
        await bot.telegram.sendMessage(chatId, okTxt, { parse_mode: 'Markdown', reply_markup: mkKb() });
    } catch (e) {
        try { await bot.telegram.sendMessage(chatId, `✅ WhatsApp Connected: ${phone}`); } catch (e2) {}
    }
}

bot.command('pair', async (ctx) => {
    if (ctx.chat.type === 'private') return tgReply(ctx, '⚠️ গ্রুপে ব্যবহার করুন');
    const chatId = ctx.chat.id;
    try { await ctx.deleteMessage(); } catch (e) {}

    const args = ctx.message.text.split(' ').slice(1);
    if (!args[0]) return tgReply(ctx, 'Usage: `/pair 88017XXXXXXXX`');
    const phone = args[0].replace(/[^0-9]/g, '');
    if (phone.length < 10) return tgReply(ctx, '❌ ভুল নাম্বার');

    for (const p of Object.keys(pendingPairs)) {
        if (pendingPairs[p].chatId === chatId) await cleanPairMsgs(p);
    }
    if (sessions[phone]) return tgReply(ctx, `✅ *ALREADY CONNECTED*\n\n📱 \`${phone}\`\n🟢 ONLINE`);

    const statusMsg = await tgReply(ctx, `⏳ *GENERATING PAIR CODE...*\n\n📱 \`${phone}\`\n_অপেক্ষা করুন..._`);
    pendingPairs[phone] = { chatId, statusId: statusMsg?.message_id, codeId: null, ts: Date.now() };
    savePending();

    try {
        const sessionDir = `session_${phone}`;
        if (fs.existsSync(sessionDir)) fs.rmSync(sessionDir, { recursive: true, force: true });

        const { state: authState, saveCreds } = await useMultiFileAuthState(sessionDir);
        const sock = makeWASocket({ auth: authState, printQRInTerminal: false, logger: pino({ level: 'silent' }), browser: ['Ubuntu', 'Chrome', '20.0.04'], markOnlineOnConnect: true });
        sock.ev.on('creds.update', saveCreds);
        let done = false;

        sock.ev.on('connection.update', async (u) => {
            if (u.connection === 'open' && !done) { done = true; await handleConnect(phone, sock); }
            if (u.connection === 'close') {
                const code = u.lastDisconnect?.error?.output?.statusCode;
                if (code === DisconnectReason.loggedOut) {
                    delete sessions[phone];
                    if (fs.existsSync(sessionDir)) fs.rmSync(sessionDir, { recursive: true, force: true });
                } else if (!done) setTimeout(() => reconnectUser(phone), 3000);
            }
        });

        await sleep(2000);
        const code = await sock.requestPairingCode(phone);
        console.log(`[WA:${phone}] code: ${code}`);

        const pp = pendingPairs[phone];
        if (pp?.statusId) { try { await bot.telegram.deleteMessage(chatId, pp.statusId); } catch (e) {} pp.statusId = null; }
        savePending();

        const codeText = `🔑 *PAIRING CODE*\n\n\`${code}\`\n\n_বাটনে চাপ দিয়ে কোড কপি করুন_\n\n📱 WhatsApp → Linked Devices → Link with phone number\n\n⏳ কানেক্ট হলে এই মেসেজ ডিলিট হবে`;
        const kb = { inline_keyboard: [[{ text: `📋 COPY CODE`, copy_text: { text: code } }]] };
        
        const codeMsg = await ctx.reply(codeText, { parse_mode: 'Markdown', reply_markup: kb });

        if (pendingPairs[phone]) {
            pendingPairs[phone].codeId = codeMsg.message_id;
            savePending();
        }
    } catch (e) {
        console.error('pair err:', e);
        await cleanPairMsgs(phone);
        await tgReply(ctx, `❌ *PAIR FAILED*\n\n\`${e.message}\``);
    }
});

bot.on(['photo', 'video'], async (ctx) => {
    try {
        if (ctx.chat.type !== 'private' || ctx.from.id !== OWNER_ID) return;
        let fileId, type, fileName;
        if (ctx.message.photo) { fileId = ctx.message.photo[ctx.message.photo.length - 1].file_id; type = 'photo'; fileName = `menu_${Date.now()}.jpg`; }
        else { fileId = ctx.message.video.file_id; type = 'video'; fileName = `menu_${Date.now()}.mp4`; }
        const link = await ctx.telegram.getFileLink(fileId);
        const fp = path.join(MEDIA_DIR, fileName);
        const res = await axios({ url: link.href, responseType: 'stream' });
        const w = fs.createWriteStream(fp);
        res.data.pipe(w);
        await new Promise((ok, err) => { w.on('finish', ok); w.on('error', err); });
        saveJSON(MENU_MEDIA_FILE, { type, path: fp });
        await ctx.reply(`✅ Menu ${type} saved!`);
    } catch (e) { await ctx.reply('❌ ' + e.message); }
});

// ========== WA attach ==========
function attachWA(sock, phone) {
    sock.ev.on('messages.upsert', async ({ messages, type }) => {
        if (type !== 'notify') return;
        for (const msg of messages) {
            try { await handleMsg(sock, msg, phone); } catch (e) { console.error('msg:', e.message); }
        }
    });
    sock.ev.on('group-participants.update', async (ev) => {
        try {
            if (!state.welcomes[ev.id] && !state.goodbyes[ev.id]) return;
            for (const p of ev.participants) {
                if (ev.action === 'add' && state.welcomes[ev.id])
                    await sock.sendMessage(ev.id, { text: `👋 Welcome @${p.split('@')[0]}!`, mentions: [p] });
                else if (ev.action === 'remove' && state.goodbyes[ev.id])
                    await sock.sendMessage(ev.id, { text: `👋 Goodbye @${p.split('@')[0]}`, mentions: [p] });
            }
        } catch (e) {}
    });
}

async function reconnectUser(phone) {
    try {
        const sessionDir = `session_${phone}`;
        if (!fs.existsSync(sessionDir)) return;
        const { state: aState, saveCreds } = await useMultiFileAuthState(sessionDir);
        const sock = makeWASocket({ auth: aState, printQRInTerminal: false, logger: pino({ level: 'silent' }), markOnlineOnConnect: true });
        sock.ev.on('creds.update', saveCreds);
        sock.ev.on('connection.update', async (u) => {
            if (u.connection === 'open') { await handleConnect(phone, sock); }
            else if (u.connection === 'close') {
                const code = u.lastDisconnect?.error?.output?.statusCode;
                if (code !== DisconnectReason.loggedOut) setTimeout(() => reconnectUser(phone), 3000);
            }
        });
    } catch (e) {}
}

// ========== Audio filters ==========
const AUDIO_FILTERS = {
    bass: 'bass=g=15', deep: 'asetrate=44100*0.8,aresample=44100', reverse: 'areverse',
    slow: 'atempo=0.7', tempo: 'atempo=1.5', nightcore: 'asetrate=44100*1.25,aresample=44100',
    smooth: 'lowpass=f=3000', echo: 'aecho=0.8:0.9:1000:0.3', robot: 'aecho=0.8:0.8:5:0.8',
    chipmunk: 'asetrate=44100*1.5,aresample=44100', dark: 'bass=g=20,dynaudnorm',
    blown: 'acompressor=threshold=-20dB:ratio=8', reverb: 'aecho=0.8:0.9:500|1000:0.4|0.3',
    vapor: 'aecho=0.8:0.88:60:0.4', treble: 'treble=g=10', earrape: 'volume=10',
    '8d': 'apulsator=hz=0.125', distort: 'acompressor=threshold=0.089:ratio=9',
    karaoke: 'pan=stereo|c0=c0|c1=-1*c1', flanger: 'flanger', gate: 'agate',
    phaser: 'aphaser', chorus: 'chorus=0.7:0.9:55:0.4:0.25:2'
};

// ========== Anti ==========
async function runAnti(sock, msg, from, senderJid, isOwnerMsg) {
    if (isOwnerMsg) return false;
    const cfg = state.anti[from];
    if (!cfg) return false;
    const txt = (msg.message?.conversation || msg.message?.extendedTextMessage?.text || msg.message?.imageMessage?.caption || msg.message?.videoMessage?.caption || '');
    const mentions = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
    const del = async () => { try { await sock.sendMessage(from, { delete: msg.key }); } catch (e) {} };
    const kick = async () => { try { await sock.groupParticipantsUpdate(from, [senderJid], 'remove'); } catch (e) {} };

    if (cfg.link && /(https?:\/\/|www\.|chat\.whatsapp\.com\/|wa\.me\/|t\.me\/)/i.test(txt)) {
        await del();
        if (cfg.linkAction === 'kick') { await kick(); try { await sock.sendMessage(from, { text: `🚫 লিংক পাঠানোর জন্য কিক`, mentions: [senderJid] }); } catch (e) {} }
        else { try { await sock.sendMessage(from, { text: `🚫 লিংক ডিলিট`, mentions: [senderJid] }); } catch (e) {} }
        return true;
    }
    if (cfg.media && (msg.message?.imageMessage || msg.message?.videoMessage)) { await del(); if (cfg.mediaAction === 'kick') await kick(); return true; }
    if (cfg.video && msg.message?.videoMessage) { await del(); if (cfg.videoAction === 'kick') await kick(); return true; }
    if (cfg.sticker && msg.message?.stickerMessage) { await del(); return true; }
    if (cfg.tag && mentions.length > 0) { await del(); if (cfg.tagAction === 'kick') await kick(); return true; }
    if (cfg.badword) {
        const bad = ['chutiya','madarchod','boka','gandu','kutta','harami','khanki','magi','bhodai','choda'];
        if (bad.some(w => txt.toLowerCase().includes(w))) { await del(); if (cfg.badwordAction === 'kick') await kick(); return true; }
    }
    return false;
}

// ========== Main handler ==========
async function handleMsg(sock, msg, phone) {
    if (!msg.message) return;
    const from = msg.key.remoteJid;
    if (!from || from === 'status@broadcast') return;
    const isGroup = from.endsWith('@g.us');
    const senderJid = jidNormalizedUser(msg.key.participant || msg.key.remoteJid);
    const isOwnerMsg = msg.key.fromMe;
    const botId = jidNormalizedUser(sock.user.id);
    const prefix = state.prefix;
    const text = (msg.message.conversation || msg.message.extendedTextMessage?.text || msg.message.imageMessage?.caption || msg.message.videoMessage?.caption || '').trim();

    if (state.autoRead) { try { await sock.readMessages([msg.key]); } catch (e) {} }
    if (state.autoreactMode !== 'off' && !isOwnerMsg) {
        try { const emoji = state.autoreactMode === 'on' ? '❤️' : state.autoreactMode; await sock.sendMessage(from, { react: { text: emoji, key: msg.key } }); } catch (e) {}
    }
    if (state.autoTyping) { try { await sock.sendPresenceUpdate('composing', from); } catch (e) {} }
    if (state.autoRecording) { try { await sock.sendPresenceUpdate('recording', from); } catch (e) {} }
    if (state.ghostTyping) { try { await sock.sendPresenceUpdate('composing', from); await sleep(1500); await sock.sendPresenceUpdate('paused', from); } catch (e) {} }

    let groupMeta = null;
    if (isGroup) { try { groupMeta = await sock.groupMetadata(from); } catch (e) {} }
    if (isGroup) { if (await runAnti(sock, msg, from, senderJid, isOwnerMsg)) return; }

    if (!text || !text.startsWith(prefix)) return;
    const args = text.slice(prefix.length).trim().split(/ +/);
    const cmd = (args.shift() || '').toLowerCase();
    if (!cmd) return;
    if (state.selfMode && !isOwnerMsg) return;

    const reply = (t, opt = {}) => sock.sendMessage(from, { text: t, ...opt }, { quoted: msg });
    const mentionedJid = msg.message.extendedTextMessage?.contextInfo?.mentionedJid || [];
    const quoted = msg.message.extendedTextMessage?.contextInfo?.quotedMessage;
    const quotedId = msg.message.extendedTextMessage?.contextInfo?.stanzaId;
    const quotedPart = msg.message.extendedTextMessage?.contextInfo?.participant;
    const target = quoted ? jidNormalizedUser(quotedPart) : mentionedJid[0];

    let isAdmin = false;
    if (isGroup && groupMeta) isAdmin = groupMeta.participants.some(p => p.id === senderJid && (p.admin === 'admin' || p.admin === 'superadmin'));
    const notOwner = !isOwnerMsg && senderJid !== jidNormalizedUser(OWNER_NUMBER + '@s.whatsapp.net');
    const grpAdmin = () => { if (!isGroup) { reply('❌ Group only'); return true; } if (!isAdmin && notOwner) { reply('❌ Admin only'); return true; } return false; };
    const ownerOnly = () => { if (notOwner) { reply('❌ Owner only'); return true; } return false; };

    try {
        // ===== MENU (লিংক উপরে এবং নিচে বাটন) =====
        if (['menu', 'help', 'list'].includes(cmd)) {
            const mm = loadJSON(MENU_MEDIA_FILE, { type: null, path: null });
            const txt = getMenuText();
            
            // বাটন এবং ফুটার সেট করা হলো
            const sendOpts = { 
                caption: txt, 
                footer: 'YEAKUB MD LITE',
                templateButtons: [
                    { urlButton: { displayText: '📢 Telegram Channel', url: CHANNEL_LINK } },
                    { urlButton: { displayText: '👥 Pair Group', url: PAIR_GROUP_LINK } }
                ]
            };

            if (mm.type === 'photo' && fs.existsSync(mm.path)) {
                try { return await sock.sendMessage(from, { image: fs.readFileSync(mm.path), ...sendOpts }, { quoted: msg }); }
                catch (e) { return await sock.sendMessage(from, { image: fs.readFileSync(mm.path), caption: txt }, { quoted: msg }); }
            }
            if (mm.type === 'video' && fs.existsSync(mm.path)) {
                try { return await sock.sendMessage(from, { video: fs.readFileSync(mm.path), ...sendOpts }, { quoted: msg }); }
                catch (e) { return await sock.sendMessage(from, { video: fs.readFileSync(mm.path), caption: txt }, { quoted: msg }); }
            }
            try { return await sock.sendMessage(from, { text: txt, footer: 'YEAKUB MD LITE', templateButtons: sendOpts.templateButtons }, { quoted: msg }); }
            catch (e) {
                return await sock.sendMessage(from, {
                    text: `${txt}\n\n📢 ${CHANNEL_LINK}\n👥 ${PAIR_GROUP_LINK}`
                }, { quoted: msg });
            }
        }

        // ===== BASIC =====
        if (['ping', 'ping2'].includes(cmd)) { 
            const s = Date.now(); 
            const botInfo = `🏓 *PONG!* ⚡ ${Date.now() - s}ms\n\n` +
                            `⏱️ *Runtime:* ${Math.floor(process.uptime())}s\n` +
                            `💻 *Node:* ${process.version}\n` +
                            `📱 *Platform:* ${process.platform}\n` +
                            `🧠 *RAM:* ${(process.memoryUsage().rss/1024/1024).toFixed(1)}MB\n` +
                            `👑 *Owner:* YEAKUB\n` +
                            `🤖 *Bot:* YEAKUB MD LITE`;
            return reply(botInfo); 
        }
        if (cmd === 'runtime') { const u = process.uptime(); return reply(`⏱️ ${Math.floor(u/3600)}h ${Math.floor((u%3600)/60)}m ${Math.floor(u%60)}s`); }
        if (cmd === 'device') return reply(`💻 Node ${process.version}\n${process.platform}\nRAM: ${(process.memoryUsage().rss/1024/1024).toFixed(1)}MB`);
        if (cmd === 'owner') {
            const v = `BEGIN:VCARD\nVERSION:3.0\nFN:YEAKUB\nTEL;type=CELL;waid=${OWNER_NUMBER}:+${OWNER_NUMBER}\nEND:VCARD`;
            return sock.sendMessage(from, { contacts: { displayName: 'Owner', contacts: [{ vcard: v }] } }, { quoted: msg });
        }

        // ===== OWNER =====
        if (cmd === 'self') { if (ownerOnly()) return; state.selfMode = true; saveState(); return reply('🔒 Self ON'); }
        if (cmd === 'public') { if (ownerOnly()) return; state.selfMode = false; saveState(); return reply('🌐 Public ON'); }
        if (cmd === 'prefix') { if (ownerOnly()) return; if (args[0] === 'set' && args[1]) { state.prefix = args[1]; saveState(); return reply(`✅ Prefix: ${args[1]}`); } return reply(`Prefix: \`${state.prefix}\``); }
        if (cmd === 'setchannel') { if (ownerOnly()) return; if (!args[0]) return reply('link?'); state.channel = args[0]; saveState(); return reply('✅ Set'); }
        if (cmd === 'anticall') { if (ownerOnly()) return; state.anticall = !state.anticall; saveState(); return reply(`📞 Anticall: ${state.anticall ? 'ON' : 'OFF'}`); }

        // ===== PROFILE =====
        if (cmd === 'getpp') { if (!target) return reply('Mention user'); try { const url = await sock.profilePictureUrl(target, 'image'); return sock.sendMessage(from, { image: { url }, caption: `📷 ${target.split('@')[0]}` }); } catch (e) { return reply('❌ No PP'); } }
        if (cmd === 'setpp') { if (!quoted?.imageMessage) return reply('Reply to image'); try { const buf = await downloadMediaMessage({ key: msg.key, message: quoted }, 'buffer', {}, { logger: pino({ level: 'silent' }) }); await sock.updateProfilePicture(botId, buf); return reply('✅ PP updated'); } catch (e) { return reply('❌ ' + e.message); } }
        if (cmd === 'fullpp') { if (!target) return reply('Mention user'); try { const url = await sock.profilePictureUrl(target, 'image'); return sock.sendMessage(from, { image: { url }, caption: '🖼️' }); } catch (e) { return reply('❌'); } }
        if (cmd === 'tginfo') return reply(`📱 ${sock.user.name || 'Bot'}\nJID: ${botId}\nPhone: ${phone}`);
        if (cmd === 'numinfo') { if (!target) return reply('Mention'); return reply(`📱 ${target.split('@')[0]}`); }
        if (cmd === 'vv') {
            const q = quoted || msg.message.viewOnceMessageV2?.message || msg.message.viewOnceMessage?.message || msg.message;
            const inner = q?.imageMessage || q?.videoMessage;
            if (!inner) return reply('Reply view-once');
            try {
                const buf = await downloadMediaMessage({ key: msg.key, message: q }, 'buffer', {}, { logger: pino({ level: 'silent' }) });
                if (inner.mimetype?.startsWith('image')) return sock.sendMessage(from, { image: buf, caption: '📸' }, { quoted: msg });
                return sock.sendMessage(from, { video: buf, caption: '🎥' }, { quoted: msg });
            } catch (e) { return reply('❌ ' + e.message); }
        }
        if (cmd === 'save') { if (!quoted) return reply('Reply to message'); state.savedMsgs.push({ id: Date.now(), msg: quoted }); saveState(); return reply(`✅ Saved`); }
        if (cmd === 'get') {
            if (!state.savedMsgs.length) return reply('No saved msgs');
            const last = state.savedMsgs[state.savedMsgs.length - 1];
            try { await sock.sendMessage(from, { forward: { key: { remoteJid: from, fromMe: false, id: 'x' }, message: last.msg } }); } catch (e) { return reply('❌ ' + e.message); }
            return;
        }
        if (cmd === 'checkmsg') return reply(`📨 ${Object.keys(msg.message)[0]}\nFrom: ${from}\nSender: ${senderJid}`);

        // ===== GROUP =====
        if (['tagall', 'hidetag', 'everyone'].includes(cmd)) {
            if (grpAdmin()) return;
            const ms = groupMeta.participants.map(p => p.id);
            const t = args.join(' ') || 'Attention!';
            if (cmd === 'hidetag') return sock.sendMessage(from, { text: t, mentions: ms });
            return sock.sendMessage(from, { text: `📢 *${t}*\n\n${ms.map(m => '@' + m.split('@')[0]).join(' ')}`, mentions: ms });
        }
        if (['kick', 'kick2'].includes(cmd)) { if (grpAdmin()) return; if (!target) return reply('Reply/mention'); try { await sock.groupParticipantsUpdate(from, [target], 'remove'); return reply(`✅ Kicked @${target.split('@')[0]}`, { mentions: [target] }); } catch (e) { return reply('❌ ' + e.message); } }
        if (cmd === 'kickall') {
            if (grpAdmin()) return;
            const toKick = groupMeta.participants.filter(p => !p.admin && p.id !== botId).map(p => p.id);
            if (!toKick.length) return reply('No members');
            await reply(`⏳ Kicking ${toKick.length}...`);
            let ok = 0;
            for (let i = 0; i < toKick.length; i += 20) {
                const chunk = toKick.slice(i, i + 20);
                try { await sock.groupParticipantsUpdate(from, chunk, 'remove'); ok += chunk.length; }
                catch (e) { for (const jid of chunk) { try { await sock.groupParticipantsUpdate(from, [jid], 'remove'); ok++; } catch (e2) {} } }
            }
            return reply(`✅ Kicked ${ok}/${toKick.length}`);
        }
        if (['kickadmin', 'kickalladmin'].includes(cmd)) {
            if (grpAdmin()) return;
            const toKick = groupMeta.participants.filter(p => p.admin && p.id !== botId && (cmd === 'kickalladmin' || p.id !== senderJid)).map(p => p.id);
            if (!toKick.length) return reply('No admins');
            let ok = 0;
            for (const jid of toKick) { try { await sock.groupParticipantsUpdate(from, [jid], 'remove'); ok++; } catch (e) {} }
            return reply(`✅ Kicked ${ok} admins`);
        }
        if (['promote', 'demote'].includes(cmd)) { if (grpAdmin()) return; if (!target) return reply('Mention'); try { await sock.groupParticipantsUpdate(from, [target], cmd); return reply(`✅ ${cmd} @${target.split('@')[0]}`, { mentions: [target] }); } catch (e) { return reply('❌ ' + e.message); } }
        if (['dadmins', 'demoteadmins'].includes(cmd)) {
            if (grpAdmin()) return;
            const list = groupMeta.participants.filter(p => p.admin && p.id !== botId && p.id !== senderJid).map(p => p.id);
            let ok = 0;
            for (const jid of list) { try { await sock.groupParticipantsUpdate(from, [jid], 'demote'); ok++; } catch (e) {} }
            return reply(`✅ Demoted ${ok}`);
        }
        if (cmd === 'tagadmins') { if (grpAdmin()) return; const adm = groupMeta.participants.filter(p => p.admin).map(p => p.id); const t = args.join(' ') || 'Admin attention'; return sock.sendMessage(from, { text: `📢 *${t}*\n\n${adm.map(a => '@' + a.split('@')[0]).join(' ')}`, mentions: adm }); }
        if (['mute', 'close'].includes(cmd)) { if (grpAdmin()) return; await sock.groupSettingUpdate(from, 'announcement'); return reply('🔇 Closed'); }
        if (['unmute', 'open'].includes(cmd)) { if (grpAdmin()) return; await sock.groupSettingUpdate(from, 'not_announcement'); return reply('🔊 Opened'); }
        if (cmd === 'setgname') { if (grpAdmin()) return; if (!args[0]) return reply('Provide name'); try { await sock.groupUpdateSubject(from, args.join(' ')); return reply('✅ Updated'); } catch (e) { return reply('❌ ' + e.message); } }
        if (cmd === 'setgpp') { if (grpAdmin()) return; if (!quoted?.imageMessage) return reply('Reply image'); try { const buf = await downloadMediaMessage({ key: msg.key, message: quoted }, 'buffer', {}, { logger: pino({ level: 'silent' }) }); await sock.updateProfilePicture(from, buf); return reply('✅ Group PP'); } catch (e) { return reply('❌ ' + e.message); } }
        if (cmd === 'gstatus') { if (grpAdmin()) return; if (args[0] === 'on') { state.gstatusAll[from] = true; saveState(); return reply('✅ ON'); } if (args[0] === 'off') { state.gstatusAll[from] = false; saveState(); return reply('❌ OFF'); } return reply(`GStatus: ${state.gstatusAll[from] ? 'ON' : 'OFF'}`); }
        if (cmd === 'welcome') { if (grpAdmin()) return; if (args[0] === 'on') { state.welcomes[from] = true; saveState(); return reply('✅ Welcome ON'); } if (args[0] === 'off') { state.welcomes[from] = false; saveState(); return reply('❌ OFF'); } return reply(`Welcome: ${state.welcomes[from] ? 'ON' : 'OFF'}`); }
        if (cmd === 'goodbye') { if (grpAdmin()) return; if (args[0] === 'on') { state.goodbyes[from] = true; saveState(); return reply('✅ ON'); } if (args[0] === 'off') { state.goodbyes[from] = false; saveState(); return reply('❌ OFF'); } return reply(`Goodbye: ${state.goodbyes[from] ? 'ON' : 'OFF'}`); }
        if (cmd === 'add') { if (grpAdmin()) return; if (!args[0]) return reply('Number?'); try { await sock.groupParticipantsUpdate(from, [args[0].replace(/\D/g,'') + '@s.whatsapp.net'], 'add'); return reply('✅ Added'); } catch (e) { return reply('❌ ' + e.message); } }
        if (cmd === 'massadd') { if (grpAdmin()) return; const nums = args.join(' ').split(',').map(n => n.trim().replace(/\D/g,'') + '@s.whatsapp.net'); let ok = 0; for (const n of nums) { try { await sock.groupParticipantsUpdate(from, [n], 'add'); ok++; await sleep(1000); } catch (e) {} } return reply(`✅ Added ${ok}/${nums.length}`); }
        if (cmd === 'invite') { if (grpAdmin()) return; try { const c = await sock.groupInviteCode(from); return reply(`🔗 https://chat.whatsapp.com/${c}`); } catch (e) { return reply('❌ ' + e.message); } }
        if (['del', 'delete'].includes(cmd)) { if (grpAdmin()) return; if (!quotedId) return reply('Reply to msg'); try { await sock.sendMessage(from, { delete: { remoteJid: from, fromMe: false, id: quotedId, participant: quotedPart } }); } catch (e) { return reply('❌ ' + e.message); } return; }
        if (cmd === 'listgc') return reply(`📋 \`${from}\`\nMembers: ${groupMeta?.participants?.length || 0}`);
        if (['gmsg', 'gtmsg'].includes(cmd)) { if (grpAdmin()) return; if (!args[0]) return reply('msg?'); return sock.sendMessage(from, { text: `📢 *${args.join(' ')}*` }); }

        // ===== ANTI =====
        if (cmd === 'antilink') {
            if (grpAdmin()) return;
            if (!state.anti[from]) state.anti[from] = {};
            if (args[0] === 'kick') { state.anti[from].link = true; state.anti[from].linkAction = 'kick'; saveState(); return reply('✅ Antilink: KICK'); }
            if (args[0] === 'delete') { state.anti[from].link = true; state.anti[from].linkAction = 'delete'; saveState(); return reply('✅ Antilink: DELETE'); }
            if (args[0] === 'on') { state.anti[from].link = true; saveState(); return reply('✅ ON'); }
            if (args[0] === 'off') { state.anti[from].link = false; saveState(); return reply('❌ OFF'); }
            return reply(`Antilink: ${state.anti[from].link ? 'ON' : 'OFF'}`);
        }
        const antiToggle = { antimedia: 'media', antivideo: 'video', antispam: 'spam', antibadword: 'badword', badword: 'badword', antisticker: 'sticker', antitag: 'tag', antimention: 'tag' };
        if (antiToggle[cmd]) {
            if (grpAdmin()) return;
            if (!state.anti[from]) state.anti[from] = {};
            const key = antiToggle[cmd];
            if (args[0] === 'kick') { state.anti[from][key] = true; state.anti[from][key + 'Action'] = 'kick'; saveState(); return reply(`✅ ${cmd}: KICK`); }
            if (args[0] === 'delete') { state.anti[from][key] = true; state.anti[from][key + 'Action'] = 'delete'; saveState(); return reply(`✅ ${cmd}: DELETE`); }
            if (args[0] === 'on') { state.anti[from][key] = true; saveState(); return reply(`✅ ON`); }
            if (args[0] === 'off') { state.anti[from][key] = false; saveState(); return reply(`❌ OFF`); }
            return reply(`${cmd}: ${state.anti[from][key] ? 'ON' : 'OFF'}`);
        }

        // ===== AUTO =====
        if (cmd === 'autoreact') { if (ownerOnly()) return; if (args[0] === 'on') { state.autoreactMode = 'on'; saveState(); return reply('✅ ON'); } if (args[0] === 'off') { state.autoreactMode = 'off'; saveState(); return reply('❌ OFF'); } if (args[0] === 'set' && args[1]) { state.autoreactMode = args[1]; saveState(); return reply(`✅ ${args[1]}`); } return reply(`Mode: ${state.autoreactMode}`); }
        if (['autoread', 'xautoread'].includes(cmd)) { if (ownerOnly()) return; state.autoRead = !state.autoRead; saveState(); return reply(`AutoRead: ${state.autoRead ? 'ON' : 'OFF'}`); }
        if (cmd === 'autotyping') { if (ownerOnly()) return; state.autoTyping = !state.autoTyping; saveState(); return reply(`AutoTyping: ${state.autoTyping ? 'ON' : 'OFF'}`); }
        if (cmd === 'autorecording') { if (ownerOnly()) return; state.autoRecording = !state.autoRecording; saveState(); return reply(`AutoRecording: ${state.autoRecording ? 'ON' : 'OFF'}`); }
        if (['ghosttyping', 'ghosttype'].includes(cmd)) { if (ownerOnly()) return; state.ghostTyping = !state.ghostTyping; saveState(); return reply(`Ghost: ${state.ghostTyping ? 'ON' : 'OFF'}`); }
        if (cmd === 'alwaysonline') { if (ownerOnly()) return; state.alwaysOnline = !state.alwaysOnline; saveState(); if (state.alwaysOnline) { try { await sock.sendPresenceUpdate('available'); } catch (e) {} } return reply(`AlwaysOnline: ${state.alwaysOnline ? 'ON' : 'OFF'}`); }
        if (['setsr', 'addsr', 'savesr'].includes(cmd)) {
            if (!quoted || (!quoted.imageMessage && !quoted.videoMessage)) return reply('Reply to image/video');
            try {
                const buf = await downloadMediaMessage({ key: msg.key, message: quoted }, 'buffer', {}, { logger: pino({ level: 'silent' }) });
                const inF = path.join(TMP_DIR, `sr_${Date.now()}.${quoted.imageMessage ? 'jpg' : 'mp4'}`);
                const outF = path.join(TMP_DIR, `sr_${Date.now()}.webp`);
                fs.writeFileSync(inF, buf);
                const f = quoted.imageMessage
                    ? `ffmpeg -i "${inF}" -vf "scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=black@0" -y "${outF}"`
                    : `ffmpeg -i "${inF}" -vf "scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=black@0,fps=10" -t 6 -y "${outF}"`;
                execSync(f);
                const fp = path.join(MEDIA_DIR, `sr_${state.stickers.length}.webp`);
                fs.renameSync(outF, fp); fs.unlinkSync(inF);
                state.stickers.push(fp); saveState();
                return reply(`✅ SR saved (${state.stickers.length})`);
            } catch (e) { return reply('❌ ' + e.message); }
        }

        // ===== DOWNLOAD (New Reliable API) =====
        if (['play', 'song', 'music', 'play2'].includes(cmd)) {
            if (!args[0]) return reply('Song name?');
            await reply('🔍 Searching...');
            try {
                const query = args.join(' ');
                // নতুন এবং রিলায়েবল এপিআই
                const api = `https://api.nexoracle.com/downloader/ytplay?apikey=free&q=${encodeURIComponent(query)}`;
                const res = await axios.get(api, { timeout: 30000 });
                
                if (!res.data || !res.data.result || !res.data.result.download_url) throw new Error('Not found');
                
                const title = res.data.result.title;
                const audioUrl = res.data.result.download_url;
                
                await reply(`⏳ Downloading audio: *${title}*...`);
                const buf = (await axios.get(audioUrl, { responseType: 'arraybuffer', timeout: 90000 })).data;
                await sock.sendMessage(from, { audio: Buffer.from(buf), mimetype: 'audio/mp4', fileName: `${title}.mp3` }, { quoted: msg });
            } catch (e) { 
                // ফেইল করলে ব্যাকআপ এপিআই
                try {
                    const search = await yts(args.join(' '));
                    if (!search.videos.length) return reply('❌ Not found');
                    const url = search.videos[0].url;
                    const title = search.videos[0].title;
                    const api2 = `https://api.davidcyriltech.my.id/download/ytmp3?url=${encodeURIComponent(url)}`;
                    const res2 = await axios.get(api2, { timeout: 30000 });
                    const audioUrl = res2.data?.result?.download_url || res2.data?.result?.url;
                    const buf = (await axios.get(audioUrl, { responseType: 'arraybuffer', timeout: 90000 })).data;
                    await sock.sendMessage(from, { audio: Buffer.from(buf), mimetype: 'audio/mp4', fileName: `${title}.mp3` }, { quoted: msg });
                } catch (err) { return reply('❌ Download failed. Try again later.'); }
            }
            return;
        }
        if (['vplay', 'vsong', 'ytmp4', 'ytvideo', 'video', 'yt'].includes(cmd)) {
            if (!args[0]) return reply('Name?');
            await reply('🔍 Searching...');
            try {
                const query = args.join(' ');
                const api = `https://api.nexoracle.com/downloader/ytmp4?apikey=free&q=${encodeURIComponent(query)}&quality=360p`;
                const res = await axios.get(api, { timeout: 30000 });
                
                if (!res.data || !res.data.result || !res.data.result.download_url) throw new Error('Not found');
                
                const title = res.data.result.title;
                const videoUrl = res.data.result.download_url;

                await reply(`⏳ Downloading video (360p): *${title}*...`);
                const buf = (await axios.get(videoUrl, { responseType: 'arraybuffer', timeout: 120000 })).data;
                await sock.sendMessage(from, { video: Buffer.from(buf), caption: `🎬 ${title}` }, { quoted: msg });
            } catch (e) { 
                 try {
                    const search = await yts(args.join(' '));
                    if (!search.videos.length) return reply('❌ Not found');
                    const url = search.videos[0].url;
                    const title = search.videos[0].title;
                    const api2 = `https://api.davidcyriltech.my.id/download/ytmp4?url=${encodeURIComponent(url)}&quality=360p`;
                    const res2 = await axios.get(api2, { timeout: 30000 });
                    const videoUrl = res2.data?.result?.download_url || res2.data?.result?.url;
                    const buf = (await axios.get(videoUrl, { responseType: 'arraybuffer', timeout: 120000 })).data;
                    await sock.sendMessage(from, { video: Buffer.from(buf), caption: `🎬 ${title}` }, { quoted: msg });
                } catch (err) { return reply('❌ Download failed. Try again.'); }
            }
            return;
        }
        if (['fb', 'facebook', 'ig', 'insta', 'instagram', 'tiktok', 'tt', 'dl', 'download'].includes(cmd)) {
            if (!args[0]) return reply('URL?');
            await reply('⏳ Downloading...');
            try {
                let api;
                if (['fb', 'facebook'].includes(cmd)) api = `https://api.nexoracle.com/downloader/facebook?apikey=free&url=${encodeURIComponent(args[0])}`;
                else if (['ig', 'insta', 'instagram'].includes(cmd)) api = `https://api.nexoracle.com/downloader/instagram?apikey=free&url=${encodeURIComponent(args[0])}`;
                else if (['tiktok', 'tt'].includes(cmd)) api = `https://api.nexoracle.com/downloader/tiktok?apikey=free&url=${encodeURIComponent(args[0])}`;
                else api = `https://api.nexoracle.com/downloader/universal?apikey=free&url=${encodeURIComponent(args[0])}`;
                const res = await axios.get(api, { timeout: 30000 });
                const v = res.data?.result?.video || res.data?.result?.url || res.data?.result?.data?.url;
                if (!v) throw new Error('No video');
                const buf = (await axios.get(v, { responseType: 'arraybuffer', timeout: 90000 })).data;
                await sock.sendMessage(from, { video: Buffer.from(buf), caption: '🎬' }, { quoted: msg });
            } catch (e) { return reply('❌ ' + e.message); }
            return;
        }

        // ===== CONVERT =====
        if (['tosticker', 'tos', 'sticker'].includes(cmd)) {
            const q = quoted || msg.message;
            if (!q.imageMessage && !q.videoMessage) return reply('Reply to image/video');
            try {
                const buf = await downloadMediaMessage({ key: msg.key, message: q }, 'buffer', {}, { logger: pino({ level: 'silent' }) });
                const inF = path.join(TMP_DIR, `in_${Date.now()}.${q.imageMessage ? 'jpg' : 'mp4'}`);
                const outF = path.join(TMP_DIR, `out_${Date.now()}.webp`);
                fs.writeFileSync(inF, buf);
                const f = q.imageMessage
                    ? `ffmpeg -i "${inF}" -vf "scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=black@0" -y "${outF}"`
                    : `ffmpeg -i "${inF}" -vf "scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=black@0,fps=10" -t 6 -y "${outF}"`;
                execSync(f);
                await sock.sendMessage(from, { sticker: fs.readFileSync(outF) }, { quoted: msg });
                fs.unlinkSync(inF); fs.unlinkSync(outF);
            } catch (e) { return reply('❌ ' + e.message); }
            return;
        }
        if (['brat', 'stmaker'].includes(cmd)) {
            if (!args[0]) return reply('Text?');
            try {
                const res = await axios.get(`https://api.nexoracle.com/image-creating/brat?apikey=free&text=${encodeURIComponent(args.join(' '))}`, { responseType: 'arraybuffer', timeout: 20000 });
                const inF = path.join(TMP_DIR, `brat_${Date.now()}.png`);
                const outF = path.join(TMP_DIR, `brat_${Date.now()}.webp`);
                fs.writeFileSync(inF, Buffer.from(res.data));
                execSync(`ffmpeg -i "${inF}" -vf "scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=black@0" -y "${outF}"`);
                await sock.sendMessage(from, { sticker: fs.readFileSync(outF) }, { quoted: msg });
                fs.unlinkSync(inF); fs.unlinkSync(outF);
            } catch (e) { return reply('❌ ' + e.message); }
            return;
        }
        if (cmd === 'tts') {
            if (!args[0]) return reply('Text?');
            try {
                const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(args.join(' ').slice(0, 200))}&tl=en&client=tw-ob`;
                const buf = (await axios.get(url, { responseType: 'arraybuffer', timeout: 20000 })).data;
                await sock.sendMessage(from, { audio: Buffer.from(buf), mimetype: 'audio/mp3', ptt: true }, { quoted: msg });
            } catch (e) { return reply('❌ ' + e.message); }
            return;
        }
        if (cmd === 'font') {
            if (!args[0]) return reply('Text?');
            const styled = args.join(' ').split('').map(c => {
                const code = c.charCodeAt(0);
                if (code >= 65 && code <= 90) return String.fromCharCode(0x1D5A0 + (code - 65));
                if (code >= 97 && code <= 122) return String.fromCharCode(0x1D5BA + (code - 97));
                return c;
            }).join('');
            return reply(`✨ ${styled}`);
        }

        // ===== STATUS =====
        if (cmd === 'status') {
            const q = quoted || msg.message;
            const txt = args.join(' ');
            try {
                if (q.imageMessage) { const buf = await downloadMediaMessage({ key: msg.key, message: q }, 'buffer', {}, { logger: pino({ level: 'silent' }) }); await sock.sendMessage('status@broadcast', { image: buf, caption: txt || '' }); return reply('✅ Image status'); }
                else if (q.videoMessage) { const buf = await downloadMediaMessage({ key: msg.key, message: q }, 'buffer', {}, { logger: pino({ level: 'silent' }) }); await sock.sendMessage('status@broadcast', { video: buf, caption: txt || '' }); return reply('✅ Video status'); }
                else if (txt) { await sock.sendMessage('status@broadcast', { text: txt }); return reply('✅ Text status'); }
                return reply('Text or media?');
            } catch (e) { return reply('❌ ' + e.message); }
        }

        // ===== AI =====
        if (['gpt', 'ai'].includes(cmd)) {
            if (!args[0]) return reply('Ask?');
            await reply('🤔');
            try { const r = await axios.get(`https://api.nexoracle.com/ai/chatgpt?apikey=free&q=${encodeURIComponent(args.join(' '))}`, { timeout: 30000 }); return reply(`🤖 ${r.data?.result || r.data?.response || 'No answer'}`); }
            catch (e) { return reply('❌ ' + e.message); }
        }

        // ===== EXTRA =====
        if (cmd === 'spam') {
            if (ownerOnly()) return;
            if (!args[0] || !args[1]) return reply('.spam <n> <txt>');
            const n = Math.min(parseInt(args[0]) || 5, 10);
            const t = args.slice(1).join(' ');
            for (let i = 0; i < n; i++) { await reply(t); await sleep(300); }
            return;
        }

        // ===== TAG =====
        if (['mention', 'admention'].includes(cmd)) {
            if (!isGroup) return reply('Group only');
            const list = cmd === 'admention' ? groupMeta.participants.filter(p => p.admin).map(p => p.id) : groupMeta.participants.map(p => p.id);
            return sock.sendMessage(from, { text: `📢 ${args.join(' ') || 'Attention'}\n\n${list.map(t => '@' + t.split('@')[0]).join(' ')}`, mentions: list });
        }
        if (['mtag', 'masktag'].includes(cmd)) {
            if (!isGroup) return reply('Group only');
            const ms = groupMeta.participants.map(p => p.id);
            const t = args.join(' ') || 'Hey';
            const hidden = t.split('').map((c, i) => i === 0 ? c : '\u200b').join('');
            return sock.sendMessage(from, { text: hidden, mentions: ms });
        }
        if (['ptag', 'stag', 'tagme'].includes(cmd)) {
            if (!isGroup) return reply('Group only');
            if (cmd === 'tagme') return sock.sendMessage(from, { text: `@${senderJid.split('@')[0]}`, mentions: [senderJid] });
            const ms = groupMeta.participants.map(p => p.id);
            return sock.sendMessage(from, { text: args.join(' ') || 'Tag', mentions: ms });
        }
        if (cmd === 'ship') {
            if (mentionedJid.length < 2) return reply('Mention 2');
            const p = Math.floor(Math.random() * 100);
            return reply(`💕 ${mentionedJid[0].split('@')[0]} ❤️ ${mentionedJid[1].split('@')[0]}\nLove: ${p}%`);
        }

        // ===== AUDIO EFFECTS =====
        if (AUDIO_FILTERS[cmd]) {
            if (!quoted?.audioMessage && !quoted?.videoMessage) return reply('Reply audio');
            await reply('🎵 Processing...');
            try {
                const buf = await downloadMediaMessage({ key: msg.key, message: quoted }, 'buffer', {}, { logger: pino({ level: 'silent' }) });
                const inF = path.join(TMP_DIR, `a_${Date.now()}.mp3`);
                const outF = path.join(TMP_DIR, `a_${Date.now()}_o.mp3`);
                fs.writeFileSync(inF, buf);
                execSync(`ffmpeg -i "${inF}" -af "${AUDIO_FILTERS[cmd]}" -y "${outF}"`, { timeout: 60000 });
                await sock.sendMessage(from, { audio: fs.readFileSync(outF), mimetype: 'audio/mp4' }, { quoted: msg });
                fs.unlinkSync(inF); fs.unlinkSync(outF);
            } catch (e) { return reply('❌ ' + e.message); }
            return;
        }

        // ===== CHANNEL =====
        if (cmd === 'chid') return reply(`📢 ${from}\nID: ${from.split('@')[0]}`);
        if (cmd === 'reactch') { if (!quotedId) return reply('Reply'); try { await sock.sendMessage(from, { react: { text: args[0] || '❤️', key: { remoteJid: from, fromMe: false, id: quotedId, participant: quotedPart } } }); } catch (e) { return reply('❌ ' + e.message); } return; }

        return reply(`❓ ${cmd}\n${prefix}menu`);
    } catch (e) {
        console.error('cmd err:', e);
        return reply(`❌ ${e.message}`);
    }
}

// ========== Startup ==========
(async () => {
    console.log('🤖 Starting...');
    await bot.launch({ handlerTimeout: 300000 });
    console.log('✅ Telegram online');

    for (const folder of fs.readdirSync(__dirname)) {
        if (!folder.startsWith('session_') || !fs.statSync(folder).isDirectory()) continue;
        const phone = folder.replace('session_', '');
        if (!/^\d+$/.test(phone)) continue;
        if (!fs.existsSync(path.join(folder, 'creds.json'))) continue;
        try {
            const { state: aState, saveCreds } = await useMultiFileAuthState(folder);
            if (aState.creds.registered) {
                const sock = makeWASocket({ auth: aState, printQRInTerminal: false, logger: pino({ level: 'silent' }) });
                sock.ev.on('creds.update', saveCreds);
                sock.ev.on('connection.update', async (u) => {
                    if (u.connection === 'open') {
                        await handleConnect(phone, sock);
                        console.log(`✅ Restored ${phone}`);
                    }
                });
            }
        } catch (e) {}
    }
    process.once('SIGINT', () => bot.stop('SIGINT'));
    process.once('SIGTERM', () => bot.stop('SIGTERM'));
})();