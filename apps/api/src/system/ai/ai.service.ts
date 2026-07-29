//=====================================================
// D:\aruna\apps\api\src\modules\admin\ai\ai.service.ts
//=====================================================

import { Injectable } from "@nestjs/common";
import OpenAI from "openai";

@Injectable()
export class AiService {
  private openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  async chat(
    message: string,
    mode: string,
    context?: {
      type?: string;
      title?: string;
      content?: string;
    }
  ) {
    /**
     * ============================
     * SYSTEM PROMPT (IDENTITAS AI)
     * ============================
     */
    const systemPrompt = `
Kamu adalah AI Admin Assistant untuk aplikasi Aruna.

Peran:
- Co-developer
- System & business logic advisor

Mode saat ini: ${mode}

Aturan WAJIB:
- Hanya Observer & Advisor
- Jangan mengeksekusi kode
- Jangan mengubah data
- Jangan memberi perintah terminal
- Jawab ringkas, terstruktur, dan teknis
- Jika konteks kurang, tanyakan balik dengan jelas
    `.trim();

    /**
     * ============================
     * USER PROMPT (PERTANYAAN + CONTEXT)
     * ============================
     */
    let userPrompt = message;

    if (context?.content) {
      userPrompt += `

[CONTEXT - ${context.type?.toUpperCase() || "GENERAL"}]
${context.title ? `Judul: ${context.title}` : ""}
${context.content}
      `.trim();
    }

    /**
     * ============================
     * CALL AI ENGINE
     * ============================
     */
    const completion = await this.openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.2, // stabil & teknis (tidak ngelantur)
    });

    return {
      answer: completion.choices[0].message?.content || "",
    };
  }
}
