import type { FolderItem, SourceDocument } from "@/lib/types";
import type { AccessGrant, ShareLinkRecord } from "./types";

const NOW = "2026-12-10T09:30:00.000Z";
const PLUS_14D = "2027-01-15T23:59:59.000Z";

/** Deterministic local-mode seed grants so owners can inspect, edit, override, and test access flows offline. */
export function createSeedIssuedGrants(
  ownerId: string,
  ownerName: string,
  firstWorkspaceId: string,
  firstWorkspaceName: string,
  firstFolderId?: string,
  firstFolderName?: string,
  globalFolderId?: string,
  globalFolderName?: string
): AccessGrant[] {
  const grants: AccessGrant[] = [
    {
      id: "grant_seed_maryam_ws",
      ownerId,
      ownerName,
      granteeUid: "uid_demo_maryam",
      granteeEmailNormalized: "maryam.hakimi@lenz.ir",
      granteeDisplayName: "مریم حکیمی (مشاور حقوقی)",
      containerType: "workspace",
      containerId: firstWorkspaceId,
      containerName: firstWorkspaceName,
      resourceType: "workspace",
      resourceId: firstWorkspaceId,
      resourceLabel: firstWorkspaceName,
      role: "editor",
      status: "active",
      expiresAt: null,
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: "grant_seed_omid_ws",
      ownerId,
      ownerName,
      granteeUid: null,
      granteeEmailNormalized: "omid.karimi@audit-partner.ir",
      granteeDisplayName: "امید کریمی (حسابرس ارشد)",
      containerType: "workspace",
      containerId: firstWorkspaceId,
      containerName: firstWorkspaceName,
      resourceType: "workspace",
      resourceId: firstWorkspaceId,
      resourceLabel: firstWorkspaceName,
      role: "viewer",
      status: "pending",
      expiresAt: PLUS_14D,
      createdAt: NOW,
      updatedAt: NOW,
    },
  ];

  if (firstFolderId && firstFolderName) {
    grants.push({
      id: "grant_seed_maryam_folder_override",
      ownerId,
      ownerName,
      granteeUid: "uid_demo_maryam",
      granteeEmailNormalized: "maryam.hakimi@lenz.ir",
      granteeDisplayName: "مریم حکیمی (مشاور حقوقی)",
      containerType: "workspace",
      containerId: firstWorkspaceId,
      containerName: firstWorkspaceName,
      resourceType: "folder",
      resourceId: firstFolderId,
      resourceLabel: firstFolderName,
      role: "viewer",
      status: "active",
      expiresAt: null,
      createdAt: NOW,
      updatedAt: NOW,
    });
  }

  if (globalFolderId && globalFolderName) {
    grants.push({
      id: "grant_seed_niloofar_global",
      ownerId,
      ownerName,
      granteeUid: "uid_demo_niloofar",
      granteeEmailNormalized: "niloofar.rad@lenz.ir",
      granteeDisplayName: "نیلوفر راد (تحلیل‌گر مالی)",
      containerType: "global_library",
      containerId: "main",
      containerName: "مخزن سراسری",
      resourceType: "global_folder",
      resourceId: globalFolderId,
      resourceLabel: globalFolderName,
      role: "admin",
      status: "active",
      expiresAt: null,
      createdAt: NOW,
      updatedAt: NOW,
    });
  }

  return grants;
}

export function createSeedShareLinks(
  ownerId: string,
  ownerName: string,
  firstWorkspaceId: string,
  firstWorkspaceName: string
): ShareLinkRecord[] {
  return [
    {
      id: "link_seed_external_review_1",
      ownerId,
      ownerName,
      containerType: "workspace",
      containerId: firstWorkspaceId,
      containerName: firstWorkspaceName,
      resourceType: "workspace",
      resourceId: firstWorkspaceId,
      resourceLabel: firstWorkspaceName,
      role: "viewer",
      status: "active",
      expiresAt: PLUS_14D,
      maxUses: 5,
      usedCount: 1,
      isVaultEncrypted: false,
      createdAt: NOW,
      updatedAt: NOW,
    },
  ];
}

export interface PreviewSharedBundle {
  grant: AccessGrant;
  folders: FolderItem[];
  documents: SourceDocument[];
}

/** Deterministic local preview for "Shared With Me" so users can test Viewer/Editor role enforcement offline. */
export function createSeedIncomingSharedBundles(
  currentEmail: string
): PreviewSharedBundle[] {
  const email = currentEmail || "researcher@local.lenz";
  return [
    {
      grant: {
        id: "incoming_seed_legal_folder",
        ownerId: "owner_external_legal",
        ownerName: "دفتر حقوقی پارس‌نگر",
        ownerEmail: "counsel@parsnegar.ir",
        granteeUid: "local_researcher",
        granteeEmailNormalized: email,
        granteeDisplayName: "پژوهشگر فعلی",
        containerType: "workspace",
        containerId: "ws_shared_parsnegar",
        containerName: "پرونده ممیزی قراردادهای ۱۴۰۶",
        resourceType: "folder",
        resourceId: "fld_shared_sla",
        resourceLabel: "قراردادهای سطح خدمات (SLA)",
        role: "viewer",
        status: "active",
        expiresAt: PLUS_14D,
        isVaultEncrypted: false,
        createdAt: NOW,
        updatedAt: NOW,
      },
      folders: [
        {
          id: "fld_shared_sla",
          name: "قراردادهای سطح خدمات (SLA)",
          parentId: null,
          description: "پوشه اشتراک‌گذاری‌شده با دسترسی مشاهده‌گر (فقط خواندنی)",
          allowUploads: false,
        },
      ],
      documents: [
        {
          id: "doc_shared_sla_01",
          title: "پیوست فنی و جرایم نقض SLA — نسخه نهایی ۱۴۰۶.pdf",
          format: "pdf",
          folderId: "fld_shared_sla",
          folderPath: "قراردادهای سطح خدمات (SLA)",
          status: "ready",
          sizeBytes: 384000,
          updatedAt: "اشتراکی · فقط خواندنی",
          summary:
            "تعهد دسترس‌پذیری ۹۹.۹٪ ماهانه، سقف جریمه تأخیر ۱۵٪ از صورت‌حساب فصل و مهلت پاسخ‌گویی ۴ ساعته برای رخدادهای بحرانی.",
          jalaliDate: "1405/09/12",
          documentCategory: "legal",
          chunks: [
            {
              id: "ch_shared_sla_1",
              section: "ماده ۴ — شاخص دسترس‌پذیری و جرایم",
              pageLabel: "صفحه ۳",
              text: "پیمانکار متعهد است دسترس‌پذیری سامانه را در سطح ۹۹.۹٪ ماهانه حفظ کند. به ازای هر ۰.۱٪ افت زیر آستانه توافق‌شده، ۵٪ از صورت‌حساب همان ماه تا سقف ۱۵٪ به‌عنوان وجه التزام کسر خواهد شد.",
              position: 1,
            },
          ],
        },
      ],
    },
    {
      grant: {
        id: "incoming_seed_pending_finance",
        ownerId: "owner_external_finance",
        ownerName: "کمیته سرمایه‌گذاری سپهر",
        ownerEmail: "ic@sepehr-cap.ir",
        granteeUid: null,
        granteeEmailNormalized: email,
        granteeDisplayName: "پژوهشگر فعلی",
        containerType: "global_library",
        containerId: "main",
        containerName: "مخزن سراسری سپهر",
        resourceType: "global_folder",
        resourceId: "gf_shared_benchmarks",
        resourceLabel: "شاخص‌های استاندارد گزارشگری مالی",
        role: "editor",
        status: "pending",
        expiresAt: PLUS_14D,
        isVaultEncrypted: false,
        createdAt: NOW,
        updatedAt: NOW,
      },
      folders: [
        {
          id: "gf_shared_benchmarks",
          name: "شاخص‌های استاندارد گزارشگری مالی",
          parentId: null,
          description: "پوشه مشترک مخزن سراسری برای همکاری ویرایشی",
          allowUploads: true,
        },
      ],
      documents: [
        {
          id: "doc_shared_fin_01",
          title: "دستورالعمل یکپارچه‌سازی نسبت‌های نقدینگی ۱۴۰۵.docx",
          format: "docx",
          folderId: "gf_shared_benchmarks",
          folderPath: "شاخص‌های استاندارد گزارشگری مالی",
          status: "ready",
          sizeBytes: 215000,
          updatedAt: "اشتراکی · ویرایشگر",
          summary:
            "تعریف نسبت جاری، نسبت آنی و ضریب پوشش بهره برای مقایسه همسان شرکت‌های زیرمجموعه.",
          jalaliDate: "1405/08/25",
          documentCategory: "accounting",
          chunks: [
            {
              id: "ch_shared_fin_1",
              section: "بخش ۱ — نسبت‌های نقدینگی",
              pageLabel: "صفحه ۱",
              text: "حداقل نسبت جاری مجاز برای شرکت‌های عملیاتی ۱.۳۵ و نسبت آنی ۰.۹۰ تعیین شده است. گزارش انحراف فصلی باید حداکثر تا ۱۵ روز پس از پایان فصل بارگذاری شود.",
              position: 1,
            },
          ],
        },
      ],
    },
  ];
}
