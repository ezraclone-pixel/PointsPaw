import { motion } from "framer-motion";
import { useGetReferralInfo } from "@workspace/api-client-react";
import { Copy, Users, Coins, Share2, Check } from "lucide-react";
import { useState } from "react";

export function Referral() {
  const { data: referral, isLoading } = useGetReferralInfo();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!referral) return;
    navigator.clipboard.writeText(referral.referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred("success");
  };

  const handleShare = () => {
    if (!referral) return;
    const text = `Join PointsPaw and earn real rewards! Use my referral link:\n${referral.referralLink}`;
    if (window.Telegram?.WebApp) {
      window.open(`https://t.me/share/url?url=${encodeURIComponent(referral.referralLink)}&text=${encodeURIComponent(text)}`, "_blank");
    } else {
      navigator.share?.({ title: "PointsPaw", text, url: referral.referralLink });
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-background pb-20">
      <div className="px-4 pt-6 pb-4">
        <h1 className="text-2xl font-black text-foreground">Invite Friends</h1>
        <p className="text-muted-foreground text-sm">Earn 500 points for every friend you invite</p>
      </div>

      {/* Stats */}
      <div className="px-4 mb-4">
        <div className="bg-card border border-border rounded-2xl p-4 grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Users size={16} className="text-blue-400" />
              <p className="text-2xl font-black text-foreground">{referral?.totalReferrals ?? 0}</p>
            </div>
            <p className="text-xs text-muted-foreground">Friends Invited</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Coins size={16} className="text-primary" />
              <p className="text-2xl font-black gold-text">{(referral?.totalPointsEarned ?? 0).toLocaleString()}</p>
            </div>
            <p className="text-xs text-muted-foreground">Points Earned</p>
          </div>
        </div>
      </div>

      {/* Referral Link */}
      <div className="px-4 mb-4">
        <div className="bg-card border border-border rounded-2xl p-4">
          <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-2">Your Referral Code</p>
          <div className="flex items-center gap-2 bg-muted/30 rounded-xl px-3 py-2 mb-3">
            <code className="flex-1 text-primary font-mono font-bold text-sm truncate">
              {referral?.referralCode ?? "..."}
            </code>
          </div>
          <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-2">Your Referral Link</p>
          <div className="flex items-center gap-2 bg-muted/30 rounded-xl px-3 py-2 mb-3">
            <code className="flex-1 text-foreground text-xs truncate">
              {referral?.referralLink ?? "..."}
            </code>
          </div>
          <div className="flex gap-2">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleCopy}
              className="flex-1 flex items-center justify-center gap-2 bg-muted rounded-xl py-2.5 text-sm font-semibold text-foreground"
            >
              {copied ? <Check size={16} className="text-emerald-400" /> : <Copy size={16} />}
              {copied ? "Copied!" : "Copy Link"}
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleShare}
              className="flex-1 flex items-center justify-center gap-2 gold-gradient text-background rounded-xl py-2.5 text-sm font-bold"
            >
              <Share2 size={16} />
              Share
            </motion.button>
          </div>
        </div>
      </div>

      {/* Friends List */}
      <div className="px-4">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Invited Friends ({referral?.referredUsers?.length ?? 0})
        </h2>
        {referral?.referredUsers?.length === 0 && (
          <div className="text-center py-10">
            <Users size={40} className="text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No friends yet</p>
            <p className="text-xs text-muted-foreground mt-1">Share your link to start earning!</p>
          </div>
        )}
        <div className="space-y-2">
          {referral?.referredUsers?.map((u, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-card border border-border rounded-xl p-3 flex items-center gap-3"
            >
              <div className="w-9 h-9 rounded-full gold-gradient flex items-center justify-center font-bold text-background text-sm">
                {u.firstName[0]}
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-foreground">{u.firstName}</p>
                <p className="text-xs text-muted-foreground">
                  Joined {new Date(u.joinedAt).toLocaleDateString("en", { month: "short", day: "numeric" })}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Coins size={12} className="text-primary" />
                <span className="text-xs font-bold gold-text">+{u.pointsEarned}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
