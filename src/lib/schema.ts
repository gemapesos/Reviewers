import { z } from "zod";
import { subjectCodes } from "@content/subjects";

export const articleStatusSchema = z.enum(["draft", "notes", "ready"]);
export const articleTypeSchema = z.enum(["article", "notes", "reference"]);

export const articleFrontmatterSchema = z.object({
  title: z.string(),
  dek: z.string(),
  subject: z.enum(subjectCodes),
  status: articleStatusSchema,
  type: articleTypeSchema,
  updated: z.string(),
  order: z.number().optional(),
  sources: z.array(
    z.object({
      file: z.string(),
      pages: z.string().optional(),
    }),
  ),
});

export type ArticleFrontmatter = z.infer<typeof articleFrontmatterSchema>;
export type ArticleStatus = z.infer<typeof articleStatusSchema>;
export type ArticleType = z.infer<typeof articleTypeSchema>;
