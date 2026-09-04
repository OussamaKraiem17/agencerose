import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { FileText, ImagePlus, LoaderCircle, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader, Panneau, Pastille, Tableau, Td, Th } from "@/components/admin/kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  createArticle,
  deleteArticle,
  getAdminArticles,
  uploadArticleCover,
  updateArticle,
  type AdminArticle,
  type ArticlePayload,
} from "@/lib/api";

export const Route = createFileRoute("/_admin/admin/articles")({ component: ArticlesPage });
const empty: ArticlePayload = { title: "", excerpt: "", body: "", coverImageUrl: "", category: "" };

function ArticlesPage() {
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["admin", "articles"], queryFn: () => getAdminArticles() });
  const [editing, setEditing] = useState<AdminArticle | null>(null);
  const [form, setForm] = useState<ArticlePayload>(empty);
  const [open, setOpen] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const save = useMutation({
    mutationFn: ({ publish, payload }: { publish: boolean; payload: ArticlePayload }) =>
      editing ? updateArticle(editing.id, payload, publish) : createArticle(payload, publish),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["admin", "articles"] });
      setOpen(false);
      setEditing(null);
      setForm(empty);
      toast.success("Article enregistré");
    },
    onError: (e) =>
      toast.error(e instanceof Error ? e.message : "Impossible d'enregistrer l'article"),
  });
  const remove = useMutation({
    mutationFn: deleteArticle,
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["admin", "articles"] });
      toast.success("Article supprimé");
    },
    onError: () => toast.error("Impossible de supprimer l'article"),
  });
  const edit = (article: AdminArticle) => {
    setEditing(article);
    setForm({
      title: article.title,
      excerpt: article.excerpt ?? "",
      body: article.body,
      coverImageUrl: article.coverImageUrl ?? "",
      category: article.category ?? "",
    });
    setOpen(true);
  };
  const set = (key: keyof ArticlePayload, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));
  const submit = (publish: boolean) => {
    if (!form.title.trim() || !form.body.trim())
      return toast.error("Le titre et le contenu sont obligatoires");
    const payload = Object.fromEntries(
      Object.entries(form).filter(([, value]) => value.trim() !== ""),
    ) as ArticlePayload;
    save.mutate({ publish, payload });
  };
  return (
    <>
      <PageHeader
        titre="Articles du site"
        code="CNT-001"
        description="Rédigez et publiez les contenus éditoriaux de l'Agence Rose."
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setForm(empty);
              setOpen(true);
            }}
          >
            <Plus className="size-4" /> Nouvel article
          </Button>
        }
      />
      {open ? (
        <Panneau className="mb-5 p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold">
                {editing ? "Modifier l'article" : "Nouvel article"}
              </h2>
              <p className="text-xs text-muted-foreground">
                Enregistrez un brouillon ou publiez immédiatement.
              </p>
            </div>
            <Button variant="ghost" size="icon" aria-label="Fermer" onClick={() => setOpen(false)}>
              <X className="size-4" />
            </Button>
          </div>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              submit(false);
            }}
          >
            <div className="grid gap-4 md:grid-cols-[1fr_220px]">
              <div className="grid gap-2">
                <Label htmlFor="article-title">Titre *</Label>
                <Input
                  id="article-title"
                  value={form.title}
                  onChange={(e) => set("title", e.target.value)}
                  placeholder="Titre de l'article"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="article-category">Catégorie</Label>
                <Input
                  id="article-category"
                  value={form.category}
                  onChange={(e) => set("category", e.target.value.toUpperCase())}
                  placeholder="ACHAT, LOCATION..."
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="article-excerpt">Résumé</Label>
              <Textarea
                id="article-excerpt"
                rows={2}
                value={form.excerpt}
                onChange={(e) => set("excerpt", e.target.value)}
                placeholder="Résumé affiché dans les cartes"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="article-cover">Image de couverture</Label>
              <Input
                id="article-cover"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={uploadingCover || save.isPending}
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (!file) return;
                  setUploadingCover(true);
                  try {
                    const uploaded = await uploadArticleCover(file);
                    set("coverImageUrl", uploaded.url);
                    toast.success("Image téléversée.");
                  } catch (error) {
                    toast.error(
                      error instanceof Error ? error.message : "Téléversement impossible.",
                    );
                  } finally {
                    setUploadingCover(false);
                  }
                }}
              />
              {uploadingCover ? (
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <LoaderCircle className="size-3 animate-spin" /> Téléversement...
                </p>
              ) : null}
              {form.coverImageUrl ? (
                <div className="flex items-center gap-3 rounded-md border border-border p-2">
                  <img
                    src={form.coverImageUrl}
                    alt="Aperçu de couverture"
                    className="h-14 w-24 rounded object-cover"
                  />
                  <span className="truncate text-xs text-muted-foreground">Image sélectionnée</span>
                </div>
              ) : (
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <ImagePlus className="size-3.5" /> Sélectionnez une image JPEG, PNG ou WebP.
                </p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="article-body">Contenu *</Label>
              <Textarea
                id="article-body"
                rows={14}
                value={form.body}
                onChange={(e) => set("body", e.target.value)}
                placeholder="Rédigez le contenu de l'article..."
              />
            </div>
            <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Annuler
              </Button>
              <Button type="submit" variant="outline" disabled={save.isPending}>
                <Save className="size-4" /> Brouillon
              </Button>
              <Button type="button" disabled={save.isPending} onClick={() => submit(true)}>
                {save.isPending ? (
                  <LoaderCircle className="size-4 animate-spin" />
                ) : (
                  <FileText className="size-4" />
                )}{" "}
                Publier
              </Button>
            </div>
          </form>
        </Panneau>
      ) : null}
      {query.isLoading ? (
        <p className="py-12 text-center text-sm text-muted-foreground">
          Chargement des articles...
        </p>
      ) : (
        <Tableau>
          <thead>
            <tr>
              <Th>Article</Th>
              <Th>Catégorie</Th>
              <Th>Statut</Th>
              <Th>Mis à jour</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {(query.data ?? []).map((article) => (
              <tr key={article.id}>
                <Td>
                  <div className="max-w-[360px]">
                    <p className="truncate font-semibold">{article.title}</p>
                    <p className="truncate text-xs text-muted-foreground">/{article.slug}</p>
                  </div>
                </Td>
                <Td>{article.category ?? "—"}</Td>
                <Td>
                  <Pastille ton={article.status === "PUBLISHED" ? "vert" : "orange"}>
                    {article.status === "PUBLISHED" ? "Publié" : "Brouillon"}
                  </Pastille>
                </Td>
                <Td>{new Date(article.updatedAt).toLocaleDateString("fr-FR")}</Td>
                <Td>
                  <div className="flex justify-end gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label="Modifier"
                      onClick={() => edit(article)}
                    >
                      <Pencil className="size-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label="Supprimer"
                      disabled={remove.isPending}
                      onClick={() => {
                        if (window.confirm("Supprimer cet article ?")) remove.mutate(article.id);
                      }}
                    >
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </Tableau>
      )}
      {!query.isLoading && !query.data?.length ? (
        <Panneau className="p-10 text-center">
          <FileText className="mx-auto size-8 text-muted-foreground" />
          <p className="mt-3 font-semibold">Aucun article pour le moment</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Créez le premier contenu éditorial du site.
          </p>
        </Panneau>
      ) : null}
    </>
  );
}
