import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Share, ArrowRight, Hash, Info, Clock, Shield } from "lucide-react";

export default function Home() {
  const [roomId, setRoomId] = useState("");
  const [, setLocation] = useLocation();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (roomId.trim()) {
      setLocation(`/room/${roomId.trim()}`);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="w-full max-w-md">
        {/* Header Section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-2xl mb-4">
            <Share className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">クロスデバイス共有</h1>
          <p className="text-muted-foreground text-base">
            異なる端末間でテキスト・ファイル・写真を<br />一時的に共有できます
          </p>
        </div>

        {/* Main Card */}
        <Card className="rounded-2xl shadow-lg border border-border slide-up">
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} data-testid="form-room-join">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="room-id" className="block text-sm font-medium text-foreground mb-2">
                    <Hash className="w-4 h-4 text-primary inline mr-2" />
                    ルーム番号
                  </Label>
                  <Input
                    type="text"
                    id="room-id"
                    data-testid="input-room-id"
                    placeholder="例: 1234"
                    value={roomId}
                    onChange={(e) => setRoomId(e.target.value)}
                    className="w-full px-4 py-3 border border-input rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-colors"
                    required
                  />
                </div>
                
                <Button
                  type="submit"
                  data-testid="button-join-room"
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-3 px-4 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                >
                  <ArrowRight className="w-4 h-4 mr-2" />
                  ルームに入室
                </Button>
              </div>
            </form>

            {/* Info Section */}
            <div className="mt-6 pt-6 border-t border-border">
              <div className="flex items-start space-x-3 text-sm text-muted-foreground">
                <Info className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                <div className="space-y-1">
                  <p className="flex items-center">
                    <Clock className="w-3 h-3 mr-1" />
                    データは<strong className="text-foreground">10分後に自動削除</strong>されます
                  </p>
                  <p>• 同じ番号で複数の端末からアクセス可能</p>
                  <p>• ファイルサイズは数MB程度まで</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-muted-foreground">
          <p className="flex items-center justify-center">
            <Shield className="w-4 h-4 mr-1" />
            安全な一時共有サービス
          </p>
        </div>
      </div>
    </div>
  );
}
