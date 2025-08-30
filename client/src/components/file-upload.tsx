import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Upload, Edit, File, Camera, Send, CloudUpload } from "lucide-react";

interface FileUploadProps {
  roomId: string;
}

export default function FileUpload({ roomId }: FileUploadProps) {
  const [textContent, setTextContent] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null);
  const [selectedPhotos, setSelectedPhotos] = useState<FileList | null>(null);
  const { toast } = useToast();

  // Add text mutation
  const addTextMutation = useMutation({
    mutationFn: async (content: string) => {
      const response = await apiRequest("POST", `/api/rooms/${roomId}/text`, {
        content,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rooms", roomId] });
      setTextContent("");
      toast({
        title: "テキストを共有しました",
        description: "テキストが正常に追加されました",
      });
    },
    onError: (error: any) => {
      toast({
        title: "エラーが発生しました",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Add files mutation
  const addFilesMutation = useMutation({
    mutationFn: async (files: FileList) => {
      const formData = new FormData();
      Array.from(files).forEach((file) => {
        formData.append("files", file);
      });

      const response = await fetch(`/api/rooms/${roomId}/files`, {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error);
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rooms", roomId] });
      setSelectedFiles(null);
      setSelectedPhotos(null);
      // Reset file inputs
      const fileInput = document.getElementById("file-input") as HTMLInputElement;
      const photoInput = document.getElementById("photo-input") as HTMLInputElement;
      if (fileInput) fileInput.value = "";
      if (photoInput) photoInput.value = "";
      
      toast({
        title: "アップロード完了",
        description: "ファイルが正常にアップロードされました",
      });
    },
    onError: (error: any) => {
      toast({
        title: "エラーが発生しました",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const promises = [];

    // Add text if provided
    if (textContent.trim()) {
      promises.push(addTextMutation.mutateAsync(textContent.trim()));
    }

    // Add files if selected
    const allFiles = [];
    if (selectedFiles) {
      allFiles.push(...Array.from(selectedFiles));
    }
    if (selectedPhotos) {
      allFiles.push(...Array.from(selectedPhotos));
    }

    if (allFiles.length > 0) {
      const fileList = new DataTransfer();
      allFiles.forEach(file => fileList.items.add(file));
      promises.push(addFilesMutation.mutateAsync(fileList.files));
    }

    if (promises.length === 0) {
      toast({
        title: "コンテンツを選択してください",
        description: "テキストまたはファイルを追加してから送信してください",
        variant: "destructive",
      });
      return;
    }

    try {
      await Promise.all(promises);
    } catch (error) {
      // Error handling is done in individual mutations
    }
  };

  const isLoading = addTextMutation.isPending || addFilesMutation.isPending;

  return (
    <div className="space-y-6">
      <Card className="rounded-2xl shadow-sm border border-border">
        <CardContent className="p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center">
            <Upload className="w-5 h-5 text-primary mr-2" />
            コンテンツを共有
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4" data-testid="form-upload">
            {/* Text Input */}
            <div>
              <Label htmlFor="text-input" className="block text-sm font-medium text-foreground mb-2">
                <Edit className="w-4 h-4 text-muted-foreground inline mr-2" />
                テキスト
              </Label>
              <Textarea
                id="text-input"
                data-testid="textarea-text-content"
                placeholder="共有したいテキストを入力..."
                rows={3}
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                className="w-full px-4 py-3 border border-input rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-colors resize-none"
              />
            </div>

            {/* File Upload */}
            <div>
              <Label className="block text-sm font-medium text-foreground mb-2">
                <File className="w-4 h-4 text-muted-foreground inline mr-2" />
                ファイル
              </Label>
              <div className="upload-area border-2 border-dashed border-border rounded-lg p-6 text-center bg-muted/30 hover:bg-muted/50 cursor-pointer transition-colors">
                <input
                  type="file"
                  id="file-input"
                  data-testid="input-file-upload"
                  className="hidden"
                  multiple
                  onChange={(e) => setSelectedFiles(e.target.files)}
                />
                <label htmlFor="file-input" className="cursor-pointer">
                  <CloudUpload className="w-8 h-8 text-muted-foreground mb-2 mx-auto" />
                  <p className="text-sm text-foreground font-medium">ファイルをアップロード</p>
                  <p className="text-xs text-muted-foreground mt-1">クリックまたはドラッグ&ドロップ</p>
                </label>
              </div>
              {selectedFiles && selectedFiles.length > 0 && (
                <p className="text-xs text-muted-foreground mt-2">
                  {selectedFiles.length} ファイル選択済み
                </p>
              )}
            </div>

            {/* Photo Upload */}
            <div>
              <Label className="block text-sm font-medium text-foreground mb-2">
                <Camera className="w-4 h-4 text-muted-foreground inline mr-2" />
                写真
              </Label>
              <div className="upload-area border-2 border-dashed border-border rounded-lg p-6 text-center bg-muted/30 hover:bg-muted/50 cursor-pointer transition-colors">
                <input
                  type="file"
                  id="photo-input"
                  data-testid="input-photo-upload"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  multiple
                  onChange={(e) => setSelectedPhotos(e.target.files)}
                />
                <label htmlFor="photo-input" className="cursor-pointer">
                  <Camera className="w-8 h-8 text-muted-foreground mb-2 mx-auto" />
                  <p className="text-sm text-foreground font-medium">写真を撮影・アップロード</p>
                  <p className="text-xs text-muted-foreground mt-1">カメラまたはギャラリーから選択</p>
                </label>
              </div>
              {selectedPhotos && selectedPhotos.length > 0 && (
                <p className="text-xs text-muted-foreground mt-2">
                  {selectedPhotos.length} 写真選択済み
                </p>
              )}
            </div>

            <Button
              type="submit"
              data-testid="button-share"
              disabled={isLoading}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-3 px-4 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
            >
              <Send className="w-4 h-4 mr-2" />
              {isLoading ? "共有中..." : "共有する"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
