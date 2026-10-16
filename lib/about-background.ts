// Public-facing summaries grounded in the user-supplied bilingual CVs, 6 August 2026.
// Contact details, downloadable CVs, and internally estimated business metrics are omitted.
export const aboutBackground = {
  en: {
    heading: "Where systems meet management",
    introduction: "I work across business needs, systems, and execution: turning ambiguous policies and stakeholder requests into workflows people can build, test, and use.",
    educationLabel: "Education",
    education: [
      { title: "NUS Business School", detail: "MSc in Management", period: "2026 · expected December", body: "General management, digital transformation, consumer insight, negotiation, and structured problem solving." },
      { title: "Cornell University", detail: "MEng in Systems Engineering", period: "2022–2023", body: "Systems architecture, complex project management, stakeholder needs, and verification and validation." },
      { title: "Indiana University Bloomington", detail: "BS in Informatics · Business Cognate", period: "2018–2021", body: "Information systems and their business context, from data and web prototypes to sociotechnical ethics." },
    ],
    experienceLabel: "Selected experience",
    experience: [
      { title: "Hangzhou Huizhi", detail: "Business requirements & process optimisation", period: "Apr–Jul 2026", body: "Translated policy and stakeholder input into requirements, field dictionaries, interface mock-ups, calculation logic, and acceptance criteria across eight-plus internal workflows." },
      { title: "Chengdu Zhonghuan", detail: "Internal operations & business development", period: "Feb–Dec 2025", body: "Supported operational review, warehouse and material-planning improvements, cross-functional follow-up, and customer and project discussions." },
      { title: "Honeywell", detail: "Product engineering", period: "Jun–Aug 2023", body: "Collaborated on a virtualised engineering environment supporting Experion, including implementation and testing." },
      { title: "Siemens Industrial Software", detail: "Product design", period: "Jun–Aug 2021", body: "Turned building-management requirements into early web-interface concepts, prototypes, and customer-facing documentation." },
    ],
  },
  zh: {
    heading: "让系统思维与管理实践相遇",
    introduction: "我关注业务需求、系统与执行之间的连接：把模糊制度和多方诉求整理成可以开发、测试和使用的工作流。",
    educationLabel: "教育经历",
    education: [
      { title: "新加坡国立大学商学院", detail: "管理学理学硕士", period: "2026 · 预计 12 月毕业", body: "综合管理、数字化转型、消费者洞察、谈判与结构化问题解决。" },
      { title: "康奈尔大学", detail: "工程硕士（系统工程）", period: "2022–2023", body: "系统架构、复杂项目管理、利益相关方需求，以及验证与确认。" },
      { title: "印第安纳大学伯明顿分校", detail: "信息学理学学士 · 商科复合方向", period: "2018–2021", body: "学习信息系统在商业中的应用，涉及数据、网页原型，以及技术与社会的关系。" },
    ],
    experienceLabel: "部分工作与实习经历",
    experience: [
      { title: "杭州慧智", detail: "业务需求与流程优化", period: "2026.04–07", body: "把制度与多方需求转化为需求文档、字段字典、界面原型、计算逻辑与验收标准，涉及 8 项以上内部工作流。" },
      { title: "成都中寰", detail: "内控运营与业务拓展", period: "2025.02–12", body: "参与经营复盘、仓储与物料计划优化、跨部门跟进，以及客户与项目交流。" },
      { title: "霍尼韦尔", detail: "产品工程", period: "2023.06–08", body: "协作完成支持 Experion 系统的虚拟化工程环境实现与测试。" },
      { title: "西门子工业软件", detail: "产品设计", period: "2021.06–08", body: "把楼宇管理需求转化为早期网页界面、产品原型与面向客户的文档。" },
    ],
  },
} as const;
