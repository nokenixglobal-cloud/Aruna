//===================================================================
//
//===================================================================
export type CompanySettingsSection = 'overview' | 'audit-log' | 'format-dokumen' | 'keamanan' | 'notifikasi' | 'system' | 'team-access';
export type CompanySettingsModuleId = Exclude<CompanySettingsSection, 'overview'>;

export type SettingsFeature = {
  id: string;
  title: string;
  description: string;
  icon: string;
  details: string[];
};

export type SettingsModuleDefinition = {
  id: CompanySettingsModuleId;
  title: string;
  description: string;
  icon: string;
  features: SettingsFeature[];
};
