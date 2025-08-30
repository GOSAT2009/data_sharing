import { useEffect, useState } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, List, Clock, Circle } from "lucide-react";
import FileUpload from "@/components/file-upload";
import SharedContent from "@/components/shared-content";
import { useToast } from "@/hooks/use-toast";
import type { RoomData } from "@shared/schema";

export default function Room() {
  const [match, params] = useRoute("/room/:roomId");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [timeRemaining, setTimeRemaining] = useState("");

  const roomId = params?.roomId;

  // Get or create room
  const createRoomMutation = useMutation({
    mutationFn: async (roomId: string) => {
      const response = await apiRequest("POST", `/api/rooms/${roomId}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rooms", roomId] });
    },
  });

  // Fetch room data
  const { data: roomData, isLoading, error } = useQuery<RoomData>({
    queryKey: ["/api/rooms", roomId],
    enabled: !!roomId,
  });

  // Create room on mount if it doesn't exist
  useEffect(() => {
    if (roomId && error && (error as any).message?.includes("404")) {
      createRoomMutation.mutate(roomId);
    }
  }, [roomId, error, createRoomMutation]);

  // Calculate time remaining
  useEffect(() => {
    if (!roomData?.room.createdAt) return;

    const updateTimeRemaining = () => {
      const now = new Date();
      const createdAt = new Date(roomData.room.createdAt);
      const elapsed = now.getTime() - createdAt.getTime();
      const remaining = (10 * 60 * 1000) - elapsed; // 10 minutes in ms

      if (remaining <= 0) {
        setTimeRemaining("有効期限が切れました");
        return;
      }

      const minutes = Math.floor(remaining / (60 * 1000));
      const seconds = Math.floor((remaining % (60 * 1000)) / 1000);
      setTimeRemaining(`残り時間: ${minutes}分${seconds}秒`);
    };

    updateTimeRemaining();
    const interval = setInterval(updateTimeRemaining, 1000);

    return () => clearInterval(interval);
  }, [roomData?.room.createdAt]);

  const handleBack = () => {
    setLocation("/");
  };

  if (!match || !roomId) {
    return null;
  }

  if (isLoading || createRoomMutation.isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mb-4"></div>
          <p className="text-foreground font-medium">ルームを読み込み中...</p>
        </div>
      </div>
    );
  }

  if (error && !createRoomMutation.isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <p className="text-red-500">ルームの読み込みに失敗しました</p>
            <Button onClick={handleBack} className="mt-4">
              戻る
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Button
                variant="secondary"
                size="sm"
                onClick={handleBack}
                data-testid="button-back"
                className="flex items-center justify-center w-10 h-10 rounded-lg"
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div>
                <h1 className="text-xl font-semibold text-foreground">
                  ルーム <span className="text-primary font-mono" data-testid="text-room-id">{roomId}</span>
                </h1>
                <p className="text-sm text-muted-foreground">
                  <Clock className="w-3 h-3 inline mr-1" />
                  <span data-testid="text-time-remaining">{timeRemaining}</span>
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                <Circle className="w-2 h-2 text-green-400 mr-1 fill-current" />
                アクティブ
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upload Section */}
          <FileUpload roomId={roomId} />
          
          {/* Shared Content Section */}
          <SharedContent roomData={roomData} />
        </div>
      </main>
    </div>
  );
}
