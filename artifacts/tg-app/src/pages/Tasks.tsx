import { motion } from "framer-motion";
import { useListTasks, useCompleteTask, getListTasksQueryKey, getGetMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, ExternalLink, Radio, Eye, Share2, HelpCircle, Coins } from "lucide-react";
import { useState } from "react";

const typeIcons = {
  join_channel: Radio,
  follow: ExternalLink,
  watch: Eye,
  share: Share2,
  quiz: HelpCircle,
};

const typeLabels = {
  join_channel: "Join Channel",
  follow: "Follow",
  watch: "Watch",
  share: "Share",
  quiz: "Quiz",
};

export function Tasks() {
  const queryClient = useQueryClient();
  const { data: tasks, isLoading } = useListTasks();
  const completeTask = useCompleteTask();
  const [completing, setCompleting] = useState<number | null>(null);

  const handleComplete = (taskId: number, channelUrl: string | null) => {
    if (channelUrl) {
      window.open(channelUrl, "_blank");
      // Give user a moment to do the task
      setTimeout(() => {
        setCompleting(taskId);
        completeTask.mutate(
          { taskId, data: {} },
          {
            onSuccess: () => {
              queryClient.invalidateQueries({ queryKey: getListTasksQueryKey() });
              queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
              window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred("success");
            },
            onSettled: () => setCompleting(null),
          },
        );
      }, 2000);
    } else {
      setCompleting(taskId);
      completeTask.mutate(
        { taskId, data: {} },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListTasksQueryKey() });
            queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
            window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred("success");
          },
          onSettled: () => setCompleting(null),
        },
      );
    }
  };

  const completedTasks = tasks?.filter((t) => t.completed) ?? [];
  const pendingTasks = tasks?.filter((t) => !t.completed) ?? [];
  const totalEarnable = pendingTasks.reduce((sum, t) => sum + t.rewardPoints, 0);

  return (
    <div className="flex flex-col min-h-screen bg-background pb-20">
      <div className="px-4 pt-6 pb-4">
        <h1 className="text-2xl font-black text-foreground">Tasks</h1>
        <p className="text-muted-foreground text-sm">Complete tasks to earn points</p>
      </div>

      {/* Summary */}
      <div className="px-4 mb-4">
        <div className="bg-card border border-border rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">Completed</p>
            <p className="text-lg font-bold text-foreground">{completedTasks.length} / {tasks?.length ?? 0}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Still Available</p>
            <p className="text-lg font-bold gold-text">{totalEarnable.toLocaleString()} pts</p>
          </div>
        </div>
      </div>

      <div className="px-4 space-y-3">
        {isLoading && (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-card border border-border rounded-2xl p-4 animate-pulse">
              <div className="h-4 bg-muted rounded w-2/3 mb-2" />
              <div className="h-3 bg-muted rounded w-1/2" />
            </div>
          ))
        )}

        {/* Available Tasks */}
        {pendingTasks.map((task, i) => {
          const Icon = typeIcons[task.type as keyof typeof typeIcons] ?? ListChecks;
          const isCompleting = completing === task.id;

          return (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-card border border-border rounded-2xl p-4"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Icon size={18} className="text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-foreground text-sm leading-tight">{task.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{task.description}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-semibold">
                      {typeLabels[task.type as keyof typeof typeLabels] ?? task.type}
                    </span>
                    <div className="flex items-center gap-1">
                      <Coins size={12} className="text-primary" />
                      <span className="text-xs font-bold gold-text">+{task.rewardPoints}</span>
                    </div>
                  </div>
                </div>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleComplete(task.id, task.channelUrl ?? null)}
                  disabled={isCompleting}
                  className="gold-gradient text-background text-xs font-bold px-3 py-2 rounded-xl flex-shrink-0 disabled:opacity-50"
                >
                  {isCompleting ? "..." : "Go"}
                </motion.button>
              </div>
            </motion.div>
          );
        })}

        {/* Completed Tasks */}
        {completedTasks.length > 0 && (
          <>
            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider pt-2">Completed</p>
            {completedTasks.map((task) => {
              const Icon = typeIcons[task.type as keyof typeof typeIcons] ?? ListChecks;
              return (
                <div key={task.id} className="bg-card border border-border rounded-2xl p-4 opacity-60">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center flex-shrink-0">
                      <Icon size={18} className="text-muted-foreground" />
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-muted-foreground text-sm line-through">{task.title}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <Coins size={12} className="text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">+{task.rewardPoints} earned</span>
                      </div>
                    </div>
                    <CheckCircle2 size={20} className="text-emerald-500 flex-shrink-0" />
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>
    </div>
  );
}

function ListChecks({ size, className }: { size: number; className?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="10" y1="6" x2="21" y2="6"/><line x1="10" y1="12" x2="21" y2="12"/><line x1="10" y1="18" x2="21" y2="18"/><polyline points="3 6 4 7 6 5"/><polyline points="3 12 4 13 6 11"/><polyline points="3 18 4 19 6 17"/></svg>;
}
