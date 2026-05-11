import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  useListWithdrawals,
  useCreateWithdrawal,
  useGetMe,
  getListWithdrawalsQueryKey,
  getGetMeQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowDownToLine, Clock, CheckCircle2, XCircle, Coins, ChevronDown } from "lucide-react";

const methods = [
  { value: "kpay", label: "KBZ Pay", color: "from-blue-600 to-blue-800" },
  { value: "wavepay", label: "Wave Pay", color: "from-green-600 to-green-800" },
  { value: "cbpay", label: "CB Pay", color: "from-red-600 to-red-800" },
  { value: "usdt", label: "USDT (TRC20)", color: "from-emerald-600 to-teal-800" },
];

const statusConfig = {
  pending: { icon: Clock, color: "text-yellow-400", label: "Pending" },
  approved: { icon: CheckCircle2, color: "text-emerald-400", label: "Approved" },
  rejected: { icon: XCircle, color: "text-red-400", label: "Rejected" },
};

export function Withdraw() {
  const queryClient = useQueryClient();
  const { data: user } = useGetMe();
  const { data: withdrawals } = useListWithdrawals();
  const createWithdrawal = useCreateWithdrawal();

  const [points, setPoints] = useState("");
  const [walletAddress, setWalletAddress] = useState("");
  const [method, setMethod] = useState("kpay");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = () => {
    setError("");
    const pts = Number(points);
    if (isNaN(pts) || pts < 1000) {
      setError("Minimum withdrawal is 1,000 points");
      return;
    }
    if (!walletAddress.trim()) {
      setError("Please enter your wallet address or phone number");
      return;
    }
    if ((user?.points ?? 0) < pts) {
      setError("Insufficient points");
      return;
    }

    createWithdrawal.mutate(
      { data: { points: pts, walletAddress: walletAddress.trim(), method } },
      {
        onSuccess: () => {
          setSuccess(true);
          setPoints("");
          setWalletAddress("");
          queryClient.invalidateQueries({ queryKey: getListWithdrawalsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
          window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred("success");
          setTimeout(() => setSuccess(false), 3000);
        },
        onError: (err: any) => {
          setError(err?.data?.error ?? "Failed to submit. Try again.");
        },
      },
    );
  };

  const selectedMethod = methods.find((m) => m.value === method)!;

  return (
    <div className="flex flex-col min-h-screen bg-background pb-20">
      <div className="px-4 pt-6 pb-4">
        <h1 className="text-2xl font-black text-foreground">Withdraw</h1>
        <p className="text-muted-foreground text-sm">Convert your points to real money</p>
      </div>

      {/* Balance */}
      <div className="px-4 mb-4">
        <div className="bg-card border border-border rounded-2xl p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl gold-gradient flex items-center justify-center">
            <Coins size={20} className="text-background" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Available Points</p>
            <p className="text-2xl font-black gold-text">{(user?.points ?? 0).toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="px-4 mb-6">
        <div className="bg-card border border-border rounded-2xl p-4 space-y-4">
          {/* Method */}
          <div>
            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-2">Payment Method</p>
            <div className="grid grid-cols-2 gap-2">
              {methods.map((m) => (
                <button
                  key={m.value}
                  onClick={() => setMethod(m.value)}
                  className={`py-2.5 px-3 rounded-xl text-sm font-bold border-2 transition-all ${
                    method === m.value
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-muted/20 text-muted-foreground"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Points */}
          <div>
            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-2">
              Points Amount <span className="normal-case">(min 1,000)</span>
            </p>
            <input
              type="number"
              value={points}
              onChange={(e) => setPoints(e.target.value)}
              placeholder="1000"
              className="w-full bg-muted/30 border border-border rounded-xl px-4 py-3 text-foreground text-base font-bold focus:outline-none focus:border-primary"
              inputMode="numeric"
            />
          </div>

          {/* Wallet */}
          <div>
            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-2">
              {method === "usdt" ? "Wallet Address" : "Phone Number"}
            </p>
            <input
              type="text"
              value={walletAddress}
              onChange={(e) => setWalletAddress(e.target.value)}
              placeholder={method === "usdt" ? "TRC20 address" : "09xxxxxxxxx"}
              className="w-full bg-muted/30 border border-border rounded-xl px-4 py-3 text-foreground text-base focus:outline-none focus:border-primary"
            />
          </div>

          {error && (
            <p className="text-sm text-destructive bg-destructive/10 rounded-xl px-3 py-2">{error}</p>
          )}

          <AnimatePresence>
            {success && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2 text-emerald-400 bg-emerald-400/10 rounded-xl px-3 py-2"
              >
                <CheckCircle2 size={16} />
                <span className="text-sm font-semibold">Withdrawal request submitted!</span>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleSubmit}
            disabled={createWithdrawal.isPending}
            className="w-full gold-gradient text-background font-bold py-3.5 rounded-xl text-base flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <ArrowDownToLine size={18} />
            {createWithdrawal.isPending ? "Submitting..." : "Request Withdrawal"}
          </motion.button>
        </div>
      </div>

      {/* History */}
      <div className="px-4">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">History</h2>
        {withdrawals?.length === 0 && (
          <div className="text-center py-8">
            <p className="text-muted-foreground text-sm">No withdrawal history yet</p>
          </div>
        )}
        <div className="space-y-2">
          {withdrawals?.map((w) => {
            const s = statusConfig[w.status as keyof typeof statusConfig];
            const StatusIcon = s?.icon ?? Clock;
            return (
              <div key={w.id} className="bg-card border border-border rounded-xl p-3 flex items-center gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-sm font-bold text-foreground">{w.points.toLocaleString()} pts</span>
                    <span className="text-xs text-muted-foreground">via {methods.find((m) => m.value === w.method)?.label ?? w.method}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{new Date(w.createdAt).toLocaleDateString("en", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
                </div>
                <div className={`flex items-center gap-1 text-xs font-semibold ${s?.color ?? "text-muted-foreground"}`}>
                  <StatusIcon size={14} />
                  {s?.label ?? w.status}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
