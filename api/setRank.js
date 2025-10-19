import noblox from "noblox.js";
import fetch from "node-fetch";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, message: "Method not allowed" });
  }

  const { userId, desiredRankId } = req.body;

  if (!userId || !desiredRankId) {
    return res.status(400).json({ success: false, message: "Missing userId or desiredRankId" });
  }

  try {
    const cookie = process.env.ROBLOX_COOKIE;
    if (!cookie) throw new Error("ROBLOX_COOKIE not set in environment");

    await noblox.setCookie(cookie);

    const groupId = process.env.GROUP_ID;
    if (!groupId) throw new Error("GROUP_ID not set in environment");

    const newRankName = await noblox.setRank(groupId, userId, desiredRankId);
    console.log(`Rank set for ${userId} → ${desiredRankId} (${newRankName})`);

    const webhook = process.env.DISCORD_WEBHOOK;
    if (webhook) {
      await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: `✅ Rank updated for **${userId}** → **${newRankName}** (Rank ID: ${desiredRankId})`
        })
      });
    }

    return res.status(200).json({ success: true, message: `Rank updated to ${newRankName}` });
  } catch (err) {
    console.error("Error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
}
