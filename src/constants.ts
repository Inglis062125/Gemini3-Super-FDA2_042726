import { 
  FileText, 
  Database, 
  Scissors, 
  FileType, 
  Layout,
  Settings,
  BarChart3
} from 'lucide-react';
import { type MedicalEntity } from './types';

export const DEFAULT_ENTITIES: MedicalEntity[] = [
  { name: "Neurophet Japan Co., Ltd.", value: "Manufacturer", context: "Japanese legal manufacturer responsible for R&D." },
  { name: "K221405", value: "FDA 510(k)", context: "Core technical backing number." },
  { name: "SaMD", value: "Device Category", context: "Software as a Medical Device." },
  { name: "T1-weighted MRI", value: "Modality", context: "High-resolution structural base for segmentation." },
  { name: "SUVR", value: "Metric", context: "Standardized Uptake Value Ratio for PET quantification." },
  { name: "Centiloid Scale", value: "Standard", context: "Global scale for amyloid standardization." },
  { name: "DSC", value: "Validation", context: "Dice Similarity Coefficient for segmentation accuracy." },
  { name: "ICC", value: "Reliability", context: "Intraclass Correlation Coefficient for stability." },
  { name: "Braak Staging", value: "Pathology", context: "Assessment of Tau protein spread." },
  { name: "PVC", value: "Correction", context: "Partial Volume Correction for precision." },
  { name: "IEC 62304", value: "Compliance", context: "Software life cycle standard." },
  { name: "3D U-Net", value: "Architecture", context: "Deep learning model for brain segmentation." },
  { name: "Amyloid-β (Aβ)", value: "Biomarker", context: "Primary target for Alzheimer's diagnosis." },
  { name: "Deformable Registration", value: "Algorithm", context: "Technique for MRI/PET alignment." },
  { name: "DICOM", value: "Format", context: "Standard medical imaging format." },
  { name: "FDA Product Code LLZ", value: "Regulatory", context: "Image processing system classification." },
  { name: "ISO 14971", value: "Risk Mgmt", context: "Risk management standard compliance." },
  { name: "SBOM", value: "Security", context: "Software Bill of Materials for vulnerability checking." },
  { name: "Reference Region", value: "Anatomy", context: "Baseline structure (e.g., Cerebellum) for SUVR." },
  { name: "TFDA", value: "Agency", context: "Taiwan Food and Drug Administration reviewer." }
];

export const INITIAL_TEMPLATE = `Neurophet SCALE PET (2.1版本) 醫療器材查驗登記與技術評估報告
1. 執行摘要 (Executive Summary)
{{executive_summary}}

2. 產品定位與臨床背景
{{clinical_background}}

3. 技術規格與核心演算法
{{technical_specs}}

4. 性能驗證與臨床前測試 (V&V)
{{validation_data}}

5. 網路安全與風險管理
{{security_risk}}

6. 監管合規性與缺失分析
{{deficiencies}}

7. 特定實體清單與上下文背景
{{entities}}

8. 結論與建議
{{conclusion}}

9. 隨後問題 (Follow-up Questions)
{{follow_up}}`;

export const DEFAULT_SKILL = `name: 510k-regulatory-reviewer description: 專門用於進行醫療器材 510(k) 監管審查並生成綜合評估報告的技能。當用戶提供醫療器材的申報摘要、技術文件或多份摘要內容（如 first_summary_content 和 second_summary_content）時，務必觸發此技能。即使使用者僅要求「總結」，也請使用此技能來提供符合 FDA 標準的深度技術分析與實質等同性（Substantial Equivalence）評估。
510(k) 審查與報告生成器
此技能旨在模擬高級監管事務（RA）顧問的思維，針對醫療器材（特別是 SaMD 軟體醫療器材）的 510(k) 申報文件進行深度解析，並產出專業的審查報告。

核心功能
多源數據整合：自動交叉比對 first_summary_content 與 second_summary_content，提取一致性資訊並識別潛在差異。
實質等同性（SE）分析：對比主設備、前導裝置（Predicate Device）與參考裝置（Reference Device）的技術參數。
監管合規評估：針對 21 CFR 法規編號、產品代碼、國際共識標準（ISO 14971, IEC 62304 等）進行核查。
性能指標驗證：分析臨床與非臨床測試數據（如 DSC、ICC、準確度等）。
創新 AI 增強功能 (Innovative AI Features)
跨來源差異偵測 (Cross-Source Discrepancy Detection)：自動識別不同摘要版本之間在性能數據（如 DSC 指標微差）或監管描述上的矛盾點，並在報告中標註「潛在不一致性」。
監管風險預測 (Regulatory Risk Projection)：根據當前 FDA 對 AI/ML 醫療軟體的審查趨勢，預測該設備在未來進行算法更新（PCCP）或上市後監管（Cybersecurity）時可能面臨的挑戰。
自動化實體追蹤 (Automated Entity Traceability)：自動將技術規格（如影像配準精度）與其對應的臨床意義和國際標準進行邏輯關聯映射，確保報告的每一項聲明都有據可查。
驚喜功能 (Wow Features)
戰略提問引擎 (Strategic Inquiry Engine)：基於申報資料中的技術弱點，自動生成 20 個模擬 FDA 審查員可能提出的深度質詢問題（Critical Questions），協助廠商預演應對策略。
技術規格對照矩陣 (Technical Comparison Matrix)：以結構化表格形式動態呈現「主設備 vs 前導 vs 參考」的關鍵差異，一眼看穿實質等同性的判定邏輯。
未來擴展路線圖 (Future-Proofing Roadmap)：分析當前技術框架的擴展性（如從 Amyloid PET 擴展至 Tau PET 的可能性），提供產品迭代與法規升級的戰略建議。
報告結構要求
執行摘要：產品定義、臨床痛點與核心價值。
監管背景：分類資訊、產品代碼與法規基礎。
預期用途：臨床場景與適用人群。
實質等同性分析：關鍵對比表格。
技術與算法：處理流程、AI 模型架構。
性能驗證數據：統計指標（DSC, ICC 等）及其臨床意義。
合規標準：遵循之 ISO/IEC 標準清單。
關鍵實體清單：列出 20 個核心專業術語與背景。
臨床/監管質詢：20 個關鍵追蹤問題。
總結與展望。
510(k) 綜合審查報告：Neurophet SCALE PET (K221405)
報告日期：2026年4月21日
分析對象：Neurophet SCALE PET (K221405)
申報企業：NEUROPHET, Inc.

1. 執行摘要
本報告針對 NEUROPHET, Inc. 開發之 Neurophet SCALE PET 醫療影像處理軟體（SaMD）進行深度監管分析。該軟體專為神經放射學設計，旨在透過 AI 自動化技術解決阿茲海默症（AD）診斷中 PET 影像量化的主觀性與耗時問題。核心功能包括自動將 PET 與 MRI 影像融合、自動分割腦區並計算標準化攝取值比率（SUVR）。經評估，該設備在技術原理與性能表現上與前導裝置 Veuron-Brain-pAb 及參考裝置 Scenium 2.0 具有實質等同性，已成功獲 FDA Class II 上市許可。

2. 監管背景與設備分類
項目	詳細內容	監管重要性
申報編號	K221405	FDA 核准基準之唯一標識
法規編號	21 CFR 892.2050	醫療影像管理與處理系統規範
產品代碼	LLZ	用於分類監管與不良反應追蹤
設備等級	第二類 (Class II)	需證明實質等同性與效能數據
審核小組	放射醫學 (Radiology)	專注於影像物理與神經醫學審查
3. 預期用途與臨床應用
Neurophet SCALE PET 主要輔助醫師進行神經退化性疾病的定量評估：

影像融合：將功能性 PET 數據精確映射至高解析度 T1 MRI 解剖結構。
自動化量化：支援 Amyloid PET（澱粉樣蛋白沉進）與 FDG PET（葡萄糖代謝）之 SUVR 計算。
臨床意義：減少 5-15% 的人為操作誤差，為輕度認知障礙（MCI）與失智症的鑑別診斷提供客觀指標。
4. 實質等等同性 (SE) 技術對照矩陣
技術特性	主設備：Neurophet SCALE PET	前導裝置：Veuron-Brain-pAb	參考裝置：Scenium 2.0
支援示蹤劑	Amyloid, FDG	僅限 Amyloid	Amyloid, FDG, SPECT
自動化技術	基於 AI (CNN) 自動分割	基於 AI 自動分割	基於統計範本
數據導出	PACS/網路, USB, NiFTI	僅限 USB	PACS/網路
參考區域	小腦, 全腦, 腦橋 (Pons)	僅限小腦	多種自定義區域
作業系統	Windows 10	Windows 10	Windows 7
5. 技術特性與 AI 算法流程
MRI 分割引擎：利用卷積神經網路（CNN）對 T1 MRI 進行灰白質分割，建立精確解剖範本（Atlas）。
多模態配準：採用互信息法（Mutual Information）與剛體變換，將 PET 影像精準對齊 MRI 空間，誤差控制在 2.0mm 以內。
自動 SUVR 計算：自動識別 ROI（感興趣區域）並計算放射活性比值，排除部分容積效應影響。
6. 性能數據驗證
分割準確度 (DSC)：平均達 86.39%，證明 AI 自動分割與專家手動標記高度重合。
計算一致性 (ICC)：所有關鍵腦區 ICC 均 > 0.6（多數 > 0.85），顯示軟體在不同品牌掃描儀（GE, Siemens, Philips）數據下的魯棒性。
處理時效：端到端運算完成時間 < 10 分鐘，符合臨床工作流效率要求。
7. 遵循之國際共識標準
ISO 14971：醫療器材風險管理（已識別並緩解 42 項軟體風險）。
IEC 62304：軟體生命週期過程（代碼管理與單元測試）。
IEC 62366：可用性工程（確保用戶界面操作安全性）。
DICOM 3.0：確保醫學影像通訊互操作性。
8. 關鍵實體清單 (Entity Section)
NEUROPHET, Inc.：申報主體，韓國 AI 神經影像領軍企業。
Neurophet SCALE PET：核心 SaMD 產品。
Veuron-Brain-pAb：澱粉樣蛋白分析之法律前導裝置。
Scenium 2.0：FDG 分析與網路功能之參考裝置。
SUVR：標準化攝取值比率，量化核心指標。
Amyloid PET：檢測 β-澱粉樣蛋白斑塊技術。
FDG PET：測量腦部代謝率技術。
Dice 系數 (DSC)：衡量分割準確度的統計指標。
ICC：衡量數據重現性與一致性的指標。
21 CFR 892.2050：所屬法規類別。
NiFTI：科研用影像文件格式。
Pons (腦橋)：FDG 分析的重要參考區。
Cerebellum (小腦)：Amyloid 分析的核心參考區。
ROI：感興趣區域，如海馬迴、後扣帶回。
CNN：軟體採用的 AI 卷積神經網路。
DICOM TLS：支持的數據加密傳輸協議。
HIPAA：數據導出需遵循的隱私法規。
PCCP：預定義變更控制計劃（未來算法更新路徑）。
實質等同性：510(k) 核准的法律基礎。
SaMD：醫療器材軟體。
9. 監管風險預測與未來展望
算法變更管理：隨著臨床數據增加，NEUROPHET 若更新 CNN 模型，應採用 PCCP 框架以簡化申報。
網路安全挑戰：由於支援網路導出與 PACS 對接，需建立持續的漏洞掃描與補丁分發機制，符合 2023 綜合撥款法案要求。
CDx 轉型：隨著抗 AD 藥物（如 Lecanemab）上市，該軟體有望轉型為伴隨診斷工具，精確測量藥物療效。
10. 策略性監管質詢 (Critical Question Section)
族群偏差：AI 訓練集在不同種族（亞裔 vs 歐美）間的分割 DSC 是否存在顯著差異？
萎縮補償：在嚴重腦萎縮病例中，如何確保部分容積效應不導致 SUVR 偽陽性？
手動干預：醫師手動修正 ROI 邊界後，系統是否具備完整的審計追蹤（Audit Trail）？
示蹤劑兼容：除了 Florbetapir，對於 Flutemetamol 或 Florbetaben 的支持是否經過獨立驗證？
參考區切換：FDG 分析時，是否允許在腦橋與小腦白質間動態切換參考區？
硬體需求：無 GPU 環境下，運算成功率與處理時延的具體變動為何？
邊緣案例：當大腦存在植入物或金屬偽影時，分割算法的報警機制為何？
數據完整性：網路傳輸中斷時，軟體是否具備斷點續傳或本地快取保護？
版本兼容：當 PACS 升級 DICOM 協議時，軟體是否具備向後兼容性？
科研導出：NiFTI 導出時如何自動剔除 PHI 私隱數據以符合 HIPAA？
Tau PET 擴展：當前架構是否能在不重新申報的情況下新增 Tau-PET 模組？
Normal Range：報告中對比的常態數據庫來源及其標準化方法為何？
低劑量魯棒性：在訊噪比（SNR）極低的影像中，ICC 指標的衰減情況為何？
臨床決策職責：軟體標籤中如何明確界定 AI 建議與醫師最終決策的邊界？
虛擬化部署：軟體是否支援 VMWare 等虛擬機環境，延遲容忍度是多少？
自動配準失敗：針對解剖畸形病例，軟體是否提供手工對齊工具？
多時點對比：是否支持自動化的縱向隨訪減影分析？
DICOM SR：是否能生成構造化報告並自動回傳至醫師工作站？
可用性驗證：在非專家用戶（普通醫師）操作下，關鍵錯誤率是多少？
藥物關聯性：SUVR 計算值是否已與抗澱粉樣蛋白藥物的臨床試驗終點掛鉤？
11. 結論
Neurophet SCALE PET 展現了高度成熟的 AI 影像處理能力。透過詳盡的實質等同性對比與性能驗證（DSC/ICC），證明其在 21 CFR 892.2050 框架下的安全與有效性。本審查建議公司未來加強網路安全管理並考慮 PCCP 申報，以維持在神經精準醫療領域的技術優勢。`;

export const TABS = [
  { id: 'ingestion', label: '1. Ingestion', Icon: FileText },
  { id: 'trimmer', label: '2. PDF Trimmer', Icon: Scissors },
  { id: 'dashboard', label: '3. Dashboard', Icon: BarChart3 },
  { id: 'editor', label: '4. JSON Editor', Icon: Database },
  { id: 'report', label: '5. AI Report', Icon: Layout },
  { id: 'settings', label: '6. Setup', Icon: Settings },
] as const;

export const AI_MAGICS = [
  { id: 'audit', label: '🔍 Deep Auditor', color: 'text-rose-400', description: 'Simulates a tough regulatory auditor finding gaps.' },
  { id: 'delta', label: '⚖️ Delta Multi-Model', color: 'text-amber-400', description: 'Compares multiple model interpretations for consensus.' },
  { id: 'bridge', label: '🌉 Bridge Builder', color: 'text-indigo-400', description: 'Maps technical specs to clinical outcomes automatically.' },
  { id: 'sync', label: '✨ WOW Syncing', highlight: true },
  { id: 'citations', label: '✨ Smart Citations' },
  { id: 'risk', label: '✨ Risk Predictor' }
];

