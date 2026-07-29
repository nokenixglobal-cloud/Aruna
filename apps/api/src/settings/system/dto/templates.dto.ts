//===========================================================
// D:\aruna\apps\api\src\settings\system\dto\templates.dto.ts
//===========================================================

export class CreateTemplateDto {
  template_key: string;
  template_name: string;
  template_category: string;

  content_html?: string;
  content_json?: any;

  updated_by?: string;
}

export class UpdateTemplateDto {
  id: number;

  template_name?: string;
  template_category?: string;

  content_html?: string;
  content_json?: any;

  updated_by?: string;
}

export class DeleteTemplateDto {
  id: number;
}
