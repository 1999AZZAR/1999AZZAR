export type ProjectLink = { label: string; href: string };

export type ProjectSection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  code?: { lang: string; source: string };
};

export type FeaturedProject = {
  slug: string;
  name: string;
  kicker: string;
  title: string;
  metaTitle: string;
  description: string;
  summary: string;
  facts: { label: string; value: string }[];
  sections: ProjectSection[];
  links: ProjectLink[];
  keywords: string[];
  schemaType: 'SoftwareApplication' | 'SoftwareSourceCode' | 'ResearchProject';
  codeRepository?: string;
  programmingLanguage?: string;
  license?: string;
};

export const FEATURED_PROJECTS: FeaturedProject[] = [
  {
    slug: 'hela',
    name: 'HeLa MCP Ecosystem',
    kicker: 'AI agent tooling',
    title: 'HeLa MCP Ecosystem: one MCP endpoint for ten tool servers',
    metaTitle: 'HeLa MCP Ecosystem: Self-Hosted MCP Runtime',
    description:
      'HeLa is an open-source, self-hosted MCP workbench by Azzar Budiyanto: ten specialized MCP servers behind one lazy-loaded runtime endpoint for AI agents.',
    summary:
      'I am the main developer of HeLa, an open-source MCP workbench for AI agents. Instead of registering ten MCP servers in every client, you add one hela-runtime entry, and the runtime starts each server only when a tool from it is called.',
    facts: [
      { label: 'Role', value: 'Main developer' },
      { label: 'Cells', value: '10 MCP servers' },
      { label: 'Tool schemas', value: '295' },
      { label: 'Clients', value: '12 config formats' },
    ],
    sections: [
      {
        heading: 'The problem it solves',
        paragraphs: [
          'Agent clients such as Claude, Cursor, OpenCode, Zed and Codex each keep their own list of MCP servers. Adding a filesystem server, a browser server, a memory graph and a research server to every client means repeated configuration, slow startup and hundreds of tool schemas loaded before the agent does anything.',
          'HeLa puts those servers behind a single stdio or Streamable HTTP endpoint. No cell starts on discovery; the runtime launches a cell the first time the agent calls one of its tools.',
        ],
      },
      {
        heading: 'Ten cells, two backbones',
        paragraphs: [
          'Each server is named after a part of a biological cell and does one job. Mitosis handles task reasoning and routing, and Genome keeps a persistent memory graph. The other eight cover the workspace filesystem (Membrane), command execution (Nucleus), process harnesses (Ribosome), research (Enzyme), browser control and image perception (Cytosol), design tokens (Phenotype), Android automation (Receptor) and Blender 3D modeling (Plastid).',
        ],
      },
      {
        heading: 'Profiles instead of one big install',
        bullets: [
          'Eight profiles, from minimal (research and memory) to dev-workspace, headless-server, web-devops, android-testing and 3d-modeling.',
          'One installer writes a client fragment for twelve client formats, for you to review before merging.',
          'Runs on Node.js 22 LTS and Git 2.30 or newer. A web console, hela-console, manages scoped tokens, the tool catalog and logs.',
        ],
      },
      {
        heading: 'Install',
        code: {
          lang: 'bash',
          source:
            'git clone https://github.com/Hela-Ecosystem/hela-mcp-ecosystem.git\ncd hela-mcp-ecosystem\nnode setup.mjs --profile dev-workspace --client opencode --mode runtime',
        },
      },
    ],
    links: [
      { label: 'Documentation at hela.my.id', href: 'https://hela.my.id/' },
      { label: 'hela-mcp-ecosystem on GitHub', href: 'https://github.com/Hela-Ecosystem/hela-mcp-ecosystem' },
      { label: 'hela-runtime on GitHub', href: 'https://github.com/Hela-Ecosystem/hela-runtime' },
    ],
    keywords: ['HeLa MCP', 'MCP runtime', 'self-hosted MCP server', 'MCP tools for AI agents', 'Model Context Protocol'],
    schemaType: 'SoftwareApplication',
    codeRepository: 'https://github.com/Hela-Ecosystem/hela-mcp-ecosystem',
    programmingLanguage: 'TypeScript',
  },
  {
    slug: 'autotunepid',
    name: 'AutoTunePID',
    kicker: 'Arduino library',
    title: 'AutoTunePID: a PID controller library for Arduino with auto-tuning',
    metaTitle: 'AutoTunePID: Arduino PID Library with Auto-Tuning',
    description:
      'AutoTunePID is an open-source Arduino PID controller library with five auto-tuning methods, anti-windup and input and output filtering, for ESP32, STM32, SAMD and AVR.',
    summary:
      'AutoTunePID is my PID controller library for the Arduino IDE. It tunes itself with one of five methods, so you can get a stable loop on a heater, motor or fan without hand-tuning Kp, Ki and Kd first.',
    facts: [
      { label: 'Version', value: '1.2.0' },
      { label: 'License', value: 'MIT' },
      { label: 'Boards', value: 'AVR, SAMD, ESP32, ESP8266, STM32' },
      { label: 'Language', value: 'C++ (AUTOSAR C++14)' },
    ],
    sections: [
      {
        heading: 'Auto-tuning methods',
        bullets: [
          'Ziegler-Nichols: finds the ultimate gain (Ku) and oscillation period (Tu) from observed output extremes.',
          'Cohen-Coon: alternative multipliers for a better first response.',
          'IMC (Internal Model Control): trades robustness against speed with a lambda parameter.',
          'Tyreus-Luyben: robust tuning with little overshoot.',
          'Lambda tuning (CLD): for processes with significant dead time.',
        ],
      },
      {
        heading: 'Built for real control loops',
        bullets: [
          'Anti-windup that clamps the integral term when the output saturates, with a configurable threshold.',
          'Exponential moving average filters on input and output (alpha 0.01 to 1.0).',
          'Operational modes: normal, reverse for cooling, hold, preserve, tune and auto.',
          'Output constrained to the range you set, updated at a fixed interval.',
        ],
        paragraphs: [
          'Because it uses 32-bit fixed-width types, an Arduino Mega 2560 or a faster board such as an ESP32 or STM32 is recommended. It compiles for the Uno, with less headroom for real-time work.',
        ],
      },
      {
        heading: 'Quick start',
        code: {
          lang: 'cpp',
          source:
            '#include <AutoTunePID.h>\nusing namespace atp;\n\nAutoTunePID pid(0.0f, 255.0f, TuningMethod::ZieglerNichols);\n\nvoid setup() {\n  pid.setSetpoint(100.0f);\n  pid.enableInputFilter(0.1f);\n  pid.enableAntiWindup(true, 0.8f);\n  pid.setOperationalMode(OperationalMode::Tune);\n}\n\nvoid loop() {\n  pid.update(static_cast<float>(analogRead(A0)));\n  analogWrite(PWM_PIN, static_cast<int>(pid.getOutput()));\n}',
        },
      },
    ],
    links: [{ label: 'AutoTunePID on GitHub', href: 'https://github.com/lily-osp/AutoTunePID' }],
    keywords: ['Arduino PID library', 'PID autotune Arduino', 'PID controller Arduino', 'Ziegler-Nichols Arduino', 'ESP32 PID'],
    schemaType: 'SoftwareSourceCode',
    codeRepository: 'https://github.com/lily-osp/AutoTunePID',
    programmingLanguage: 'C++',
    license: 'https://opensource.org/licenses/MIT',
  },
  {
    slug: 'autolqr',
    name: 'AutoLQR',
    kicker: 'Arduino library',
    title: 'AutoLQR: a Linear Quadratic Regulator library for Arduino',
    metaTitle: 'AutoLQR: LQR Controller Library for Arduino',
    description:
      'AutoLQR is a lightweight Arduino LQR controller library that solves the discrete algebraic Riccati equation on the microcontroller, with static or dynamic memory allocation.',
    summary:
      'AutoLQR brings optimal state-feedback control to small microcontrollers. You describe your system with A and B matrices and your costs with Q and R, and the library computes the gain matrix K on the board.',
    facts: [
      { label: 'Version', value: '1.2.0' },
      { label: 'Dependencies', value: 'Arduino core only' },
      { label: 'Allocation', value: 'Static or dynamic' },
      { label: 'Language', value: 'C++' },
    ],
    sections: [
      {
        heading: 'What it computes',
        paragraphs: [
          'For a discrete-time system x(k+1) = A x(k) + B u(k), AutoLQR minimizes the cost J = sum of x(k)ᵀ Q x(k) + u(k)ᵀ R u(k). It solves the discrete algebraic Riccati equation iteratively and returns the control law u(k) = -K x(k).',
          'For systems too large to solve on the board, you can load gains computed offline instead.',
        ],
      },
      {
        heading: 'Two allocation modes',
        bullets: [
          'AutoLQR (AutoLQR.h): heap allocation, any number of states and inputs, good for prototyping and MIMO systems.',
          'AutoLQRStatic<N, M> (AutoLQRStatic.h): sizes fixed at compile time, no heap fragmentation, up to 3 control inputs, with an adjustable solver iteration count and tolerance.',
        ],
      },
      {
        heading: 'Quick start',
        code: {
          lang: 'cpp',
          source:
            '#include <AutoLQRStatic.h>\n\nAutoLQRStatic<2, 1> controller;  // 2 states, 1 control input\n\nfloat A[4] = { 1.0, 0.1,\n               0.0, 0.95 };\nfloat B[2] = { 0.005, 0.1 };',
        },
      },
    ],
    links: [{ label: 'AutoLQR on GitHub', href: 'https://github.com/lily-osp/AutoLQR' }],
    keywords: ['Arduino LQR library', 'LQR controller Arduino', 'LQR Arduino code', 'Riccati equation microcontroller', 'optimal control embedded'],
    schemaType: 'SoftwareSourceCode',
    codeRepository: 'https://github.com/lily-osp/AutoLQR',
    programmingLanguage: 'C++',
  },
  {
    slug: 'smart-farming-edu-sim',
    name: 'Smart Farming Mini Edu-Sim',
    kicker: 'IoT research',
    title: 'Smart Farming Mini Edu-Sim: an IoT prototype for computational thinking in primary school',
    metaTitle: 'Smart Farming Mini Edu-Sim: IoT for Primary Education',
    description:
      'Smart Farming Mini Edu-Sim is an IoT-based smart farming prototype for teaching computational thinking in primary school, published in JINITA in 2026.',
    summary:
      'Smart Farming Mini Edu-Sim is a portable ESP32 smart farming prototype for teaching computational thinking and green computing in primary school. Its design and functional evaluation are published in JINITA (Journal of Innovation Information Technology and Application), a paper I co-authored with eight colleagues.',
    facts: [
      { label: 'Published in', value: 'JINITA, Vol 8 No 2' },
      { label: 'Pages', value: '709 to 723' },
      { label: 'Year', value: '2026' },
      { label: 'Authors', value: '9, including Azzar Budiyanto' },
    ],
    sections: [
      {
        heading: 'Why it was built',
        paragraphs: [
          'Primary school pupils in remote and border regions of Indonesia, such as Merauke in South Papua, have little ICT infrastructure and few hands-on STEM tools that show how sensors, microcontrollers, data and automated decisions connect. Edu-Sim is a portable prototype meant to make that chain visible in a classroom.',
        ],
      },
      {
        heading: 'Hardware and software',
        bullets: [
          'ESP32 microcontroller.',
          'DHT22 temperature and humidity sensor and a capacitive soil-moisture sensor.',
          '16×2 LCD over I2C, with optional relay-pump control.',
          'Block programming in PictoBlox, plus text-based Arduino code.',
        ],
      },
      {
        heading: 'Functional test results',
        bullets: [
          'Sensor data updated every 5 s and shown on the LCD every 1 s without display errors.',
          'DHT22 readings within +0.3 to +0.6 °C and +1.7 to +2.8% relative humidity of a reference thermo-hygrometer.',
          'Calibrated soil-moisture scale with a mid-point error of ±3.6% of span.',
          'Pump switched by threshold logic without relay chattering.',
        ],
        paragraphs: [
          'The study shows the prototype is technically feasible for classroom demonstration. Its effect on computational thinking and green computing literacy was not measured and still needs classroom studies with teachers and pupils.',
        ],
      },
      {
        heading: 'Where to read it',
        paragraphs: [
          'The article is open on the journal site of Politeknik Negeri Cilacap. The full citation, PDF link and DOI, once the journal registers it, are on the publications page.',
        ],
      },
    ],
    links: [
      { label: 'Publications page with citation', href: '/publications' },
      { label: 'Article on the JINITA site', href: 'https://ejournal.pnc.ac.id/index.php/jinita/article/view/3495' },
    ],
    keywords: ['smart farming IoT', 'IoT for education', 'computational thinking primary school', 'IoT pertanian', 'JINITA'],
    schemaType: 'ResearchProject',
  },
];

export function getFeaturedProject(slug: string): FeaturedProject | undefined {
  return FEATURED_PROJECTS.find((p) => p.slug === slug);
}
