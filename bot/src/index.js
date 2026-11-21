import { Client, GatewayIntentBits } from "discord.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { CONFIG } from "./config.js";
import { syncGuildTelemetry } from "./services/discordSync.js";
import { handleNewMemberJoin, startWelcomeManager } from "./services/welcomeService.js";
import { handleMemberLeave, startGoodbyeManager } from "./services/goodbyeService.js";
import { startPresenceManager } from "./services/presenceService.js";
import { handleChannelRelay } from "./services/relayService.js";
import { startScheduler } from "./services/schedulerService.js";
import { startActionListener } from "./services/actionListener.js";
import { syncAnnouncementToWebsite } from "./services/announcementBridge.js";
import { startGameFeedChannelWatcher, handleGameFeedMessage } from "./services/gameFeedSync.js";
import { startDataRetentionScheduler } from "./services/dataRetentionService.js";
import {
  recordChatMessage,
  recordMemberJoin,
  recordMemberLeave,
  handleVoiceStateUpdate,
  startVoiceAnalyticsTracker
} from "./services/analyticsService.js";
import { handleCommand, handleInteraction } from "./commands/index.js";
import { registerSlashCommands } from "./commands/slashDefinitions.js";
import { doc, setDoc } from "firebase/firestore";
import { db } from "./firebase.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PID_FILE = path.resolve(__dirname, "../.bot.pid");

// Anti-Duplicate Single Instance Safeguard
function ensureSingleInstance() {
  try {
    if (fs.existsSync(PID_FILE)) {
      const oldPid = parseInt(fs.readFileSync(PID_FILE, "utf-8").trim(), 10);
      if (oldPid && oldPid !== process.pid) {
        try {
          process.kill(oldPid, 0);
          console.log(`[SingleInstance] Instance lama terdeteksi (PID: ${oldPid}). Mematikan proses lama untuk mencegah respon ganda...`);
          process.kill(oldPid, "SIGTERM");
        } catch {
          // Stale pid file, process no longer running
        }
      }
    }
    fs.writeFileSync(PID_FILE, process.pid.toString(), "utf-8");
  } catch (err) {
    console.warn("[SingleInstance Note]:", err.message);
  }
}

const cleanPidFile = () => {
  try {
    if (fs.existsSync(PID_FILE)) {
      const pid = parseInt(fs.readFileSync(PID_FILE, "utf-8").trim(), 10);
      if (pid === process.pid) {
        fs.unlinkSync(PID_FILE);
      }
    }
  } catch {}
};

process.on("exit", cleanPidFile);
process.on("SIGINT", () => {
  cleanPidFile();
  process.exit(0);
});
process.on("SIGTERM", () => {
  cleanPidFile();
  process.exit(0);
});

// Run single instance check
ensureSingleInstance();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildPresences,
    GatewayIntentBits.GuildVoiceStates
  ]
});

// Bot Ready Event
client.once("ready", async () => {
  console.log(`\n======================================================`);
  console.log(`✦ AMPHOREUS SENTINEL BOT ONLINE // ${client.user.tag}`);
  console.log(`✦ Client ID: ${client.user.id}`);
  console.log(`✦ Est. Juni 2026 • Fantasy Galaxy Community`);
  console.log(`✦ Prefix Default: ${CONFIG.prefix} & Native Slash Commands (/)`);
  console.log(`======================================================\n`);

  // Start Realtime Presence Manager (synced with Admin Dashboard bot_settings/config)
  startPresenceManager(client);

  // Start Realtime Welcome & Goodbye Message Managers
  startWelcomeManager(client);
  startGoodbyeManager(client);

  // Register Discord Slash Commands (/)
  await registerSlashCommands(client);

  // Sync telemetry for all connected guilds
  for (const guild of client.guilds.cache.values()) {
    console.log(`[Init] Performing initial telemetry sync for: ${guild.name}`);
    await syncGuildTelemetry(guild);
  }

  // Periodic Telemetry Sync every 5 minutes
  setInterval(async () => {
    for (const guild of client.guilds.cache.values()) {
      await syncGuildTelemetry(guild);
    }
  }, 5 * 60 * 1000);

  // Start background services
  startScheduler(client);
  startActionListener(client);
  startGameFeedChannelWatcher();
  startVoiceAnalyticsTracker(client);
  startDataRetentionScheduler();
});

// Slash Command Interaction Event
client.on("interactionCreate", async (interaction) => {
  await handleInteraction(interaction);
});

// Member Join Event (Greeting, Analytics & Telemetry)
client.on("guildMemberAdd", async (member) => {
  console.log(`[Member Joined] ${member.user.tag} joined ${member.guild.name}`);
  await recordMemberJoin(member);
  await handleNewMemberJoin(member);
  await syncGuildTelemetry(member.guild);
});

// Member Leave Event (Goodbye Card, Analytics & Telemetry)
client.on("guildMemberRemove", async (member) => {
  console.log(`[Member Left] ${member.user.tag} left ${member.guild.name}`);
  await recordMemberLeave(member);
  await handleMemberLeave(member);
  await syncGuildTelemetry(member.guild);
});

// Voice Channel State Event (Realtime Voice Duration Analytics)
client.on("voiceStateUpdate", async (oldState, newState) => {
  await handleVoiceStateUpdate(oldState, newState);
});

// Member Role / Profile Update Event (Realtime Staff Hierarchy Sync)
client.on("guildMemberUpdate", async (oldMember, newMember) => {
  console.log(`[Member Update] ${newMember.user.tag} updated in ${newMember.guild.name}`);
  await syncGuildTelemetry(newMember.guild);
  if (oldMember.displayAvatarURL() !== newMember.displayAvatarURL() || oldMember.displayName !== newMember.displayName) {
    try {
      const avatarUrl = newMember.user.displayAvatarURL({ extension: "png", size: 256 });
      const ref = doc(db, "member_activity", newMember.id);
      await setDoc(ref, {
        username: newMember.user.username,
        displayName: newMember.displayName || newMember.user.globalName || newMember.user.username,
        avatarUrl
      }, { merge: true });
    } catch {}
  }
});

// User Avatar & Global Profile Update Event
client.on("userUpdate", async (oldUser, newUser) => {
  if (oldUser.avatar !== newUser.avatar || oldUser.username !== newUser.username || oldUser.globalName !== newUser.globalName) {
    try {
      const avatarUrl = newUser.displayAvatarURL({ extension: "png", size: 256 });
      const ref = doc(db, "member_activity", newUser.id);
      await setDoc(ref, {
        username: newUser.username,
        displayName: newUser.globalName || newUser.username,
        avatarUrl
      }, { merge: true });
    } catch {}
  }
});

// Message Event (Commands, Analytics, Relay, Announcement Sync, Game Feeds)
client.on("messageCreate", async (message) => {
  // 0. Record realtime chat analytics for Server Insights & Member Activity
  await recordChatMessage(message);

  // 1. Process bot commands
  await handleCommand(message);

  // 2. Process channel relay
  await handleChannelRelay(message, client);

  // 3. Process announcement sync from Discord to Website
  await syncAnnouncementToWebsite(message);

  // 4. Process official game feed channels -> Website Game Realms pages
  await handleGameFeedMessage(message, client);
});

// Error handling
client.on("error", (error) => {
  console.error("[Discord Client Error]:", error);
});

process.on("unhandledRejection", (reason) => {
  console.error("[Unhandled Rejection]:", reason);
});

// Login
if (CONFIG.token) {
  client.login(CONFIG.token).catch((err) => {
    console.warn("[Login Note] Could not connect to Discord Gateway:", err.message);
    console.log("Pastikan Discord Bot Token valid dan Bot telah diundang ke server Discord Anda.");
  });
} else {
  console.warn("DISCORD_TOKEN tidak ditemukan di konfigurasi.");
}
