import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { List, Edit, FolderOpen, Clock, Copy, Download, FileText, Image } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { RoomData } from "@shared/schema";

interface SharedContentProps {
  roomData?: RoomData;
}

export default function SharedContent({ roomData }: SharedContentProps) {
  const { toast } = useToast();

  const handleCopyText = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      toast({
        title: "コピー完了",
        description: "テキストがクリップボードにコピーされました",
      });
    } catch (error) {
      toast({
        title: "コピーに失敗しました",
        description: "テキストのコピーができませんでした",
        variant: "destructive",
      });
    }
  };

  const handleDownloadFile = (filename: string, originalName: string) => {
    const link = document.createElement("a");
    link.href = `/api/files/${filename}`;
    link.download = originalName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  const formatTimestamp = (date: Date): string => {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    
    if (minutes < 1) return "たった今";
    if (minutes < 60) return `${minutes}分前`;
    const hours = Math.floor(minutes / 60);
    return `${hours}時間前`;
  };

  const textCount = roomData?.textEntries.length || 0;
  const fileCount = roomData?.fileEntries.length || 0;
  const totalSize = roomData?.fileEntries.reduce((sum, file) => sum + file.size, 0) || 0;

  return (
    <div className="space-y-6">
      <Card className="rounded-2xl shadow-sm border border-border">
        <CardContent className="p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center">
            <List className="w-5 h-5 text-primary mr-2" />
            共有中のコンテンツ
          </h2>

          {/* Text Content */}
          <div className="mb-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wide">
              テキスト
            </h3>
            <div data-testid="list-text-entries">
              {roomData?.textEntries && roomData.textEntries.length > 0 ? (
                roomData.textEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="file-item bg-secondary/50 rounded-lg p-4 mb-3 border border-border hover:translate-x-1 transition-transform"
                    data-testid={`text-entry-${entry.id}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-foreground break-words" data-testid={`text-content-${entry.id}`}>
                          {entry.content}
                        </p>
                        <p className="text-xs text-muted-foreground mt-2">
                          <Clock className="w-3 h-3 inline mr-1" />
                          <span data-testid={`text-timestamp-${entry.id}`}>
                            {formatTimestamp(entry.createdAt)}
                          </span>
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopyText(entry.content)}
                        data-testid={`button-copy-${entry.id}`}
                        className="ml-3 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-muted-foreground" data-testid="text-empty-state">
                  <Edit className="w-8 h-8 mx-auto mb-2" />
                  <p className="text-sm">まだテキストが共有されていません</p>
                </div>
              )}
            </div>
          </div>

          {/* File Content */}
          <div>
            <h3 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wide">
              ファイル
            </h3>
            <div data-testid="list-file-entries">
              {roomData?.fileEntries && roomData.fileEntries.length > 0 ? (
                roomData.fileEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="file-item bg-secondary/50 rounded-lg p-4 mb-3 border border-border hover:shadow-md transition-all"
                    data-testid={`file-entry-${entry.id}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3 flex-1 min-w-0">
                        <div className="flex-shrink-0">
                          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                            {entry.mimeType.startsWith("image/") ? (
                              <Image className="w-5 h-5 text-primary" />
                            ) : (
                              <FileText className="w-5 h-5 text-primary" />
                            )}
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate" data-testid={`file-name-${entry.id}`}>
                            {entry.originalName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            <span data-testid={`file-size-${entry.id}`}>{formatFileSize(entry.size)}</span> • 
                            <span data-testid={`file-timestamp-${entry.id}`}> {formatTimestamp(entry.createdAt)}</span>
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleDownloadFile(entry.filename, entry.originalName)}
                        data-testid={`button-download-${entry.id}`}
                        className="ml-3 inline-flex items-center px-3 py-1.5 text-xs font-medium text-primary bg-primary/10 rounded-md hover:bg-primary/20 transition-colors"
                      >
                        <Download className="w-3 h-3 mr-1" />
                        ダウンロード
                      </Button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground" data-testid="files-empty-state">
                  <FolderOpen className="w-12 h-12 mx-auto mb-3" />
                  <p className="text-sm">まだファイルが共有されていません</p>
                  <p className="text-xs mt-1">左側のフォームからファイルをアップロードしてください</p>
                </div>
              )}
            </div>

            {/* Room Statistics */}
            <div className="mt-6 pt-4 border-t border-border">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-lg font-semibold text-foreground" data-testid="stat-text-count">
                    {textCount}
                  </p>
                  <p className="text-xs text-muted-foreground">テキスト</p>
                </div>
                <div>
                  <p className="text-lg font-semibold text-foreground" data-testid="stat-file-count">
                    {fileCount}
                  </p>
                  <p className="text-xs text-muted-foreground">ファイル</p>
                </div>
                <div>
                  <p className="text-lg font-semibold text-foreground" data-testid="stat-total-size">
                    {formatFileSize(totalSize)}
                  </p>
                  <p className="text-xs text-muted-foreground">合計サイズ</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
