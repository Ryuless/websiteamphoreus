import { doc, setDoc, getDoc, collection, getDocs, deleteDoc } from "firebase/firestore";
import { db } from "../firebase.js";
import { syncAllGameFeeds } from "./gameFeedSync.js";

/**
 * Synchronizes guild telemetry, profile, staff roster, announcements (last 30 days), and games with Firestore in realtime.
 * Guaranteed zero duplicates: uses deterministic Firestore IDs and cleans up stale/old entries.
 */
export async function syncGuildTelemetry(guild, { force = false } = {}) {
  if (!guild) return null;

  try {
    // Check connection status if not forced
    if (!force) {
      try {
        const profileSnap = await getDoc(doc(db, "server_settings", "profile"));
        if (profileSnap.exists()) {
          const prof = profileSnap.data();
          if (prof.isConnected === false) {
            // Server is explicitly disconnected; skip periodic sync
            return null;
          }
          if (prof.connectedGuildId && prof.connectedGuildId !== guild.id) {
            // Another guild is active; skip
            return null;
          }
        }
      } catch {
        // Proceed on read error
      }
    }
    // 1. Fetch members with presences if possible, fallback to cache
    let members;
    try {
      members = await guild.members.fetch({ withPresences: true }).catch(async () => {
        return await guild.members.fetch().catch(() => guild.members.cache);
      });
    } catch {
      members = guild.members.cache;
    }

    const channels = guild.channels.cache;
    const roles = guild.roles.cache;

    let humanTotal = 0;
    let humanActive = 0;
    let botTotal = 0;
    let botActive = 0;
    let staffCount = 0;
    const staffMembers = [];
    const memberJoinDates = {};

    // Process members for metrics and staff extraction
    members.forEach((member) => {
      const isBot = member.user?.bot;
      const status = member.presence?.status || 'offline';
      const isActive = status === 'online' || status === 'idle' || status === 'dnd';

      if (isBot) {
        botTotal++;
        if (isActive) botActive++;
      } else {
        humanTotal++;
        if (isActive) humanActive++;
        if (member.joinedAt) {
          memberJoinDates[member.id] = member.joinedAt.toISOString();
        }

        const memberRoles = Array.from(member.roles.cache.values());
        const hasStaffRole = memberRoles.some((r) => {
          const n = r.name.toUpperCase();
          return (
            n.includes('GOD') ||
            n.includes('PRIMO') ||
            n.includes('TITAN') ||
            n.includes('ADMIN') ||
            n.includes('STAFF') ||
            n.includes('DEMIGOD') ||
            n.includes('GODLING') ||
            n.includes('OLYMPUS') ||
            n.includes('OLIMPUS') ||
            n.includes('GUARDIAN')
          );
        });

        if (hasStaffRole) {
          staffCount++;

          // Tier hierarchy calculation
          let tier = 'Demigod';
          let tierOrder = 4;
          let sigil = '🜚';

          const roleNames = memberRoles.map((r) => r.name.toUpperCase());
          if (roleNames.some((n) => n.includes('PRIMO') || n.includes('PRIMORDIAL') || (n.includes('GOD') && !n.includes('DEMIGOD') && !n.includes('GODLING')))) {
            tier = 'Primordial';
            tierOrder = 1;
            sigil = '✦';
          } else if (roleNames.some((n) => n.includes('TITAN'))) {
            tier = 'Titan';
            tierOrder = 2;
            sigil = '⚝';
          } else if (roleNames.some((n) => n.includes('OLYMPUS') || n.includes('OLIMPUS') || n.includes('GUARDIAN'))) {
            tier = 'Olympus';
            tierOrder = 3;
            sigil = '🛡';
          } else if (roleNames.some((n) => n.includes('DEMIGOD'))) {
            tier = 'Demigod';
            tierOrder = 4;
            sigil = '🜚';
          } else if (roleNames.some((n) => n.includes('GODLING'))) {
            tier = 'Godling';
            tierOrder = 5;
            sigil = '✧';
          }

          // Top role calculation
          const sortedRoles = [...memberRoles].sort((a, b) => b.position - a.position);
          const topRole = sortedRoles.find((r) => r.name !== '@everyone');
          const isGod = memberRoles.some((r) => r.name.toUpperCase().includes('GOD'));

          staffMembers.push({
            id: member.id,
            name: member.user.globalName || member.user.username,
            discordTag: member.user.username,
            avatarUrl: member.user.displayAvatarURL({ dynamic: true, size: 512 }),
            tier,
            tierOrder,
            roleTitle: topRole ? topRole.name : tier,
            subRole: '',
            hasGodRole: isGod,
            sigil,
            responsibility: `Memegang mandat resmi sebagai ${topRole ? topRole.name : tier} di Amphoreus Universe.`,
            bio: `Staff terverifikasi di server Discord Amphoreus Universe.`,
            roles: memberRoles.map((r) => r.name),
            status,
            lastSync: new Date().toISOString()
          });
        }
      }
    });

    if (guild.memberCount && guild.memberCount > (humanTotal + botTotal)) {
      humanTotal = Math.max(guild.memberCount - botTotal, 1);
    }
    if (humanActive === 0 && humanTotal > 0) {
      humanActive = 1;
    }

    // Channels
    const channelList = Array.from(channels.values())
      .filter((c) => c && (c.type === 0 || c.type === 5 || c.type === 2))
      .map((c) => ({
        id: c.id,
        name: c.name,
        parentId: c.parentId || null,
        parentName: c.parent?.name || null,
        type: c.type === 5 ? 'announcement' : c.type === 2 ? 'voice' : 'text',
        isSpecial:
          c.name.toLowerCase().includes('pengumuman') ||
          c.name.toLowerCase().includes('sanctum') ||
          c.name.toLowerCase().includes('welcome') ||
          c.name.toLowerCase().includes('announce') ||
          c.name.toLowerCase().includes('admin')
      }));

    // Roles
    const roleList = Array.from(roles.values())
      .filter((r) => r && r.name !== '@everyone')
      .sort((a, b) => b.position - a.position)
      .slice(0, 15)
      .map((r) => ({
        id: r.id,
        name: r.name,
        memberCount: r.members ? r.members.size : 0,
        color: r.hexColor && r.hexColor !== '#000000' ? r.hexColor : '#94a3b8'
      }));

    const telemetryData = {
      serverId: guild.id,
      serverName: guild.name,
      serverIcon: guild.iconURL({ dynamic: true, size: 512 }) || null,
      totalMembers: humanTotal,
      activeMembers: humanActive,
      totalBots: botTotal,
      activeBots: botActive,
      staffCount: staffCount,
      channels: channelList,
      roles: roleList,
      memberJoinDates,
      lastUpdated: new Date().toISOString()
    };

    // 1. Sync Discord Metrics
    try {
      await setDoc(doc(db, "discord_metrics", "current"), telemetryData, { merge: true });
      telemetryData.firestoreSynced = true;
    } catch (fsErr) {
      console.warn("[Sync Warning] discord_metrics setDoc note:", fsErr.message);
      telemetryData.firestoreSynced = false;
    }

    // 2. Sync Server Profile
    try {
      const profileData = {
        name: guild.name,
        serverName: guild.name,
        serverId: guild.id,
        serverIconUrl: guild.iconURL({ dynamic: true, size: 512 }) || null,
        lastModified: new Date().toISOString()
      };
      await setDoc(doc(db, "server_settings", "profile"), profileData, { merge: true });
    } catch (profErr) {
      console.warn("[Sync Warning] server_settings/profile note:", profErr.message);
    }

    // 3. Sync Real Staff Members (Preserve Admin Customizations & Bio)
    try {
      const existingStaffSnap = await getDocs(collection(db, "staff"));
      const existingStaffMap = new Map();
      for (const staffDoc of existingStaffSnap.docs) {
        existingStaffMap.set(staffDoc.id, staffDoc.data());
      }

      const currentStaffIds = new Set();
      for (const staff of staffMembers) {
        currentStaffIds.add(staff.id);
        const existing = existingStaffMap.get(staff.id);

        let finalStaffData = { ...staff };

        if (existing) {
          // Check if this staff member has been edited/customized in the Admin Dashboard
          const hasCustomBio = existing.bio && existing.bio !== "Staff terverifikasi di server Discord Amphoreus Universe.";
          const hasCustomResp = existing.responsibility && !existing.responsibility.startsWith("Memegang mandat resmi sebagai");
          const isCustomized = existing.isCustomized === true || hasCustomBio || hasCustomResp;

          finalStaffData = {
            ...staff,
            // Strictly PRESERVE admin-customized and edited profile fields
            name: (isCustomized || existing.name) ? existing.name : staff.name,
            tier: existing.tier || staff.tier,
            tierOrder: existing.tierOrder !== undefined ? existing.tierOrder : staff.tierOrder,
            sigil: existing.sigil || staff.sigil,
            bio: (isCustomized && existing.bio) ? existing.bio : (existing.bio || staff.bio),
            responsibility: (isCustomized && existing.responsibility) ? existing.responsibility : (existing.responsibility || staff.responsibility),
            avatarUrl: existing.avatarUrl || staff.avatarUrl,
            subRole: (existing.subRole && existing.subRole !== (existing.roleTitle || staff.roleTitle)) ? existing.subRole : '',
            roleTitle: existing.roleTitle !== undefined ? existing.roleTitle : (staff.roleTitle || ''),
            isCustomized: isCustomized,
            lastEditedAt: existing.lastEditedAt || null,

            // ONLY update live Discord telemetry & presence fields
            status: staff.status,
            roles: staff.roles,
            hasGodRole: staff.hasGodRole,
            discordTag: staff.discordTag,
            lastSync: new Date().toISOString()
          };
        } else {
          // Brand new staff member found in Discord
          finalStaffData = {
            ...staff,
            isCustomized: false,
            lastSync: new Date().toISOString()
          };
        }

        await setDoc(doc(db, "staff", staff.id), finalStaffData, { merge: true });
      }

      // Clean up stale staff in Firestore that are no longer staff in Discord
      for (const staffDoc of existingStaffSnap.docs) {
        if (!currentStaffIds.has(staffDoc.id)) {
          await deleteDoc(doc(db, "staff", staffDoc.id));
        }
      }
    } catch (stfErr) {
      console.warn("[Sync Warning] staff sync note:", stfErr.message);
    }

    // 4. Sync Real Discord Announcements (Strictly within the last 30 days; No duplicates)
    let syncedAnnouncements = 0;
    try {
      const now = Date.now();
      const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;

      const announceChan =
        guild.channels.cache.get('1518978522117312552') ||
        guild.channels.cache.find(
          (c) => c.isTextBased() && (c.name.includes('announc') || c.name.includes('pengumuman'))
        );

      if (announceChan) {
        const msgs = await announceChan.messages.fetch({ limit: 25 });
        for (const [, m] of msgs) {
          if (!m.content || m.content.trim().length === 0) continue;

          // STRICT FILTER: Only messages within the last 30 days!
          if (m.createdTimestamp < thirtyDaysAgo) {
            continue;
          }

          const lines = m.content.split('\n').map((l) => l.trim()).filter(Boolean);
          let title = lines[0] ? lines[0].replace(/^[#*─\s📢🚀✨🇮🇩💬]+|[#*─\s📢🚀✨🇮🇩💬]+$/g, '').trim() : 'Pengumuman Resmi';
          if (!title || title.length < 3) title = 'Pengumuman Resmi Amphoreus';
          const excerpt = lines.slice(1).join(' ').substring(0, 200) || lines[0].substring(0, 200);

          const firstAttachment = m.attachments?.first();
          const imageUrl = firstAttachment ? firstAttachment.url : '';

          const newsDoc = {
            id: m.id,
            title,
            content: m.content,
            excerpt,
            author: m.author.globalName || m.author.username,
            authorAvatar: m.author.displayAvatarURL({ dynamic: true, size: 256 }) || '',
            date: m.createdAt.toISOString().split('T')[0],
            timestamp: m.createdAt.toISOString(),
            channelId: announceChan.id,
            channelName: announceChan.name,
            tag: 'DISCORD BROADCAST',
            category: 'Pengumuman',
            isCarousel: true,
            source: 'discord',
            imageUrl
          };

          // Deterministic message.id prevents duplicates
          await setDoc(doc(db, "announcements", m.id), newsDoc, { merge: true });
          syncedAnnouncements++;
        }
      }

      // Clean up announcements in Firestore older than 30 days
      const existingNewsSnap = await getDocs(collection(db, "announcements"));
      for (const docSnap of existingNewsSnap.docs) {
        const data = docSnap.data();
        const msgTime = new Date(data.timestamp || data.date).getTime();
        if (!isNaN(msgTime) && msgTime < thirtyDaysAgo) {
          await deleteDoc(doc(db, "announcements", docSnap.id));
        }
      }
    } catch (annErr) {
      console.warn("[Sync Warning] announcement sync note:", annErr.message);
    }

    // 5. Ensure official game realms are initialized in Firestore (Non-destructive; only adds missing fixed IDs)
    try {
      const gamesSnap = await getDocs(collection(db, "games"));
      const existingGameIds = new Set(gamesSnap.docs.map((d) => d.id));
      const defaultGames = [
        {
          id: 'minecraft',
          name: 'Minecraft Astral Realm',
          genre: 'Survival Sandbox RPG',
          version: 'Java & Bedrock 1.21.x',
          status: 'Online',
          serverIp: 'play.amphoreus.net',
          port: '25565',
          bedrockIp: 'play.amphoreus.net',
          bedrockPort: '19132',
          bannerUrl: 'https://images.unsplash.com/photo-1627856013091-fed6e4e30025?auto=format&fit=crop&w=1200&q=80',
          description: 'Realm survival multiplayer terdedikasi dengan custom enchanted economy, proteksi klaim wilayah bintang, dan dungeon mingguan.',
          features: ['Cross-play Java & Bedrock', 'Astral Economy', 'Anti-Grief Protection', 'Custom Dungeons'],
          discordChannel: '⌯⌲⛏️・⌞official⬩annouce⌝'
        },
        {
          id: 'hsr',
          name: 'Honkai: Star Rail',
          genre: 'Turn-Based Space Fantasy RPG',
          version: 'Latest Patch',
          status: 'Active Expedition',
          serverIp: 'Asia / Global Server',
          bannerUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
          description: 'Armada penjelajah Trailblazer server Amphoreus Universe. Berbagi strategi Simulated Universe, build relic dewa, dan info patch resmi.',
          features: ['Build Coaching', 'Official Patch Notes', 'Gacha Showcase', 'Memory of Chaos Clears'],
          discordChannel: '⌯⌲🚂・⌞official⬩annouce⌝'
        },
        {
          id: 'genshin',
          name: 'Genshin Impact',
          genre: 'Open-World Action Adventure',
          version: 'Latest Patch',
          status: 'Active Expedition',
          serverIp: 'Asia Server',
          bannerUrl: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=1200&q=80',
          description: 'Persekutuan pengembara Teyvat. Bantuan farming material, dungeon boss domain, kode redeem, dan pengumuman resmi HoYoverse.',
          features: ['Domain Carry', 'Exploration Party', 'Spiral Abyss Guides', 'Official Announcements'],
          discordChannel: '⌯⌲📜・⌞official⬩annouce⌝'
        },
        {
          id: 'valorant',
          name: 'Valorant',
          genre: 'Tactical Hero Shooter',
          version: 'Competitive Season',
          status: 'Active Squadron',
          serverIp: 'Asia Pacific (Singapore / Jakarta)',
          bannerUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80',
          description: 'Divisi taktis skena kompetitif Amphoreus. Scrim mingguan, turnamen internal, info patch agent, dan party ranked.',
          features: ['Custom Scrims', 'Aim Coaching', '5-Stack Ranked', 'Official Patch Notes'],
          discordChannel: '⌯⌲💥・⌞official⬩annouce⌝'
        },
        {
          id: 'wuthering-waves',
          name: 'Wuthering Waves',
          genre: 'Open-World Action RPG',
          version: 'Latest Patch',
          status: 'Active Rover Fleet',
          serverIp: 'SEA / Asia Server',
          bannerUrl: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=80',
          description: 'Divisi Rover Solaris-3 Amphoreus Universe. Berita resmi Kuro Games, panduan Echo build, Tower of Adversity, dan mabar Co-op.',
          features: ['Echo Optimizer', 'Tower of Adversity', 'Co-op Boss Farm', 'Official News Feed']
        },
        {
          id: 'mobile-legends',
          name: 'Mobile Legends: Bang Bang',
          genre: '5v5 Competitive MOBA',
          version: 'Latest Season',
          status: 'Active Squad',
          serverIp: 'Indonesia / SEA Server',
          bannerUrl: 'https://images.unsplash.com/photo-1542751110-97427bbecf20?auto=format&fit=crop&w=1200&q=80',
          description: 'Skuad Land of Dawn Amphoreus Universe. Push rank bareng, turnamen mabar komunitas, info patch hero, dan event skin resmi.',
          features: ['5-Man Push Rank', 'Custom Tournament', 'Meta Draft Guide', 'Official Patch News']
        },
        {
          id: 'honor-of-kings',
          name: 'Honor of Kings',
          genre: '5v5 Strategic MOBA',
          version: 'Global Live Season',
          status: 'Active Division',
          serverIp: 'Global / Indonesia Server',
          bannerUrl: 'https://images.unsplash.com/photo-1534423861386-85a16f5d13fd?auto=format&fit=crop&w=1200&q=80',
          description: 'Divisi Honor of Kings Amphoreus Universe. Party ranked Grandmaster, pembahasan build & arcana, serta pengumuman resmi event & hero baru.',
          features: ['Ranked Party', 'Arcana & Build Tips', 'Community Scrim', 'Official Updates']
        },
        {
          id: 'arknights-endfield',
          name: 'Arknights: Endfield',
          genre: '3D Real-Time Tactical RPG',
          version: 'Official Updates',
          status: 'Active Endministrators',
          serverIp: 'Global / Asia Server',
          bannerUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
          description: 'Komando Endministrator Talos-II Amphoreus Universe. Pembaruan resmi Hypergryph/Gryphline, strategi base AIC factory, dan teori lore.',
          features: ['Official Dev Notes', 'Factory & AIC Guide', 'Operator Builds', 'Lore Discussion']
        },
        {
          id: 'zenless-zone-zero',
          name: 'Zenless Zone Zero',
          genre: 'Urban Fantasy Action RPG',
          version: 'Latest Patch',
          status: 'Active Proxies',
          serverIp: 'Asia Server',
          bannerUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80',
          description: 'Jaringan Proxy New Eridu Amphoreus Universe. Info resmi Hollow Zero, Shiyu Defense, panduan Drive Disc Agent, dan kode redeem terbaru.',
          features: ['Shiyu Defense Guides', 'Agent & W-Engine Build', 'Hollow Zero', 'Official News Feed']
        }
      ];
      for (const g of defaultGames) {
        if (!existingGameIds.has(g.id)) {
          await setDoc(doc(db, "games", g.id), g, { merge: true });
        }
      }
    } catch (gErr) {
      console.warn("[Sync Warning] games sync note:", gErr.message);
    }

    // 6. Sync official game Discord feeds for all non-Minecraft games
    try {
      await syncAllGameFeeds(guild);
    } catch (gfErr) {
      console.warn("[Sync Warning] game feeds sync note:", gfErr.message);
    }

    telemetryData.staffSynced = staffMembers.length;
    telemetryData.announcementsSynced = syncedAnnouncements;

    console.log(`[Sync] Realtime telemetry, staff (${staffMembers.length}), and announcements (${syncedAnnouncements} dlm 30hr) updated for guild: ${guild.name}`);
    return telemetryData;
  } catch (error) {
    console.error("[Sync Error] Failed to update telemetry:", error);
    return {
      serverId: guild.id,
      serverName: guild.name,
      totalMembers: guild.memberCount || 1,
      activeMembers: 1,
      totalBots: 1,
      activeBots: 1,
      staffCount: 1,
      channels: [],
      roles: [],
      firestoreSynced: false,
      lastUpdated: new Date().toISOString()
    };
  }
}
