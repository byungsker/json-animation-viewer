export type BlogLocale = "en" | "ko";

export interface BlogLink {
  label: string;
  href: string;
  download?: boolean;
}

export interface BlogComparison {
  caption: string;
  columns: string[];
  rows: { label: string; values: string[] }[];
}

export interface BlogSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  note?: string;
  links?: BlogLink[];
  comparison?: BlogComparison;
}

export interface BlogPost {
  slug: string;
  datePublished: string;
  dateModified: string;
  title: string;
  description: string;
  summary: string;
  sections: BlogSection[];
  related: string[];
}

type BlogPostContent = Omit<BlogPost, "slug" | "datePublished" | "dateModified">;
type LocalizedPost = Record<BlogLocale, BlogPostContent>;

const postDates: Record<string, { published: string; modified: string }> = {
  "what-is-lottie": {
    published: "2026-02-23T00:00:00+09:00",
    modified: "2026-07-26T00:00:00+09:00",
  },
  "json-animation-tutorial": {
    published: "2026-02-23T00:00:00+09:00",
    modified: "2026-12-17T00:00:00+09:00",
  },
  "lottie-vs-gif": {
    published: "2026-02-23T00:00:00+09:00",
    modified: "2026-07-26T00:00:00+09:00",
  },
  "best-lottie-resources": {
    published: "2026-02-23T00:00:00+09:00",
    modified: "2026-07-26T00:00:00+09:00",
  },
  "lottie-frame-rate-case": {
    published: "2026-12-17T00:00:00+09:00",
    modified: "2026-12-17T00:00:00+09:00",
  },
};

const posts: Record<string, LocalizedPost> = {
  "what-is-lottie": {
    en: {
      title: "What Is Lottie? A Practical Guide to the JSON Format",
      description:
        "Understand what a Lottie JSON file contains, what players do with it, and which limits to check before production.",
      summary:
        "Lottie is a JSON-based description of animation timing, layers, shapes, transforms, and assets. A player interprets that description at runtime; the JSON is not a video and the web preview is not a cross-platform guarantee.",
      sections: [
        {
          heading: "The useful mental model",
          paragraphs: [
            "A Lottie file is structured animation data. Top-level fields describe the composition size, frame rate, in and out frames, assets, and layers. Individual layers carry transforms, shapes, masks, effects, text, image references, and keyframes.",
            "The player library—not the JSON by itself—turns those instructions into pixels. lottie-web can render with browser technologies, while iOS and Android players use their own implementations. Player versions and supported features therefore matter as much as the exported file.",
          ],
          bullets: [
            "Use w and h to understand the source aspect ratio, not the final CSS size.",
            "Use fr, ip, and op to calculate duration: (op − ip) ÷ fr.",
            "Inspect assets to distinguish embedded images, external images, and precompositions.",
            "Inspect layers and feature flags before assuming the same result on every runtime.",
          ],
        },
        {
          heading: "What this viewer can verify",
          paragraphs: [
            "JSON Animation Viewer reads the selected file in the browser, validates a minimum Lottie-like structure, and renders it with lottie-web. It extracts metadata, builds a layer tree, scans for platform-sensitive features, and generates optimization prompts.",
            "The performance grade is a documented static heuristic. It weights layer count, expressions, effects, masks, 3D usage, embedded images, and frame rate. It is useful for deciding where to investigate, but it is not an FPS, memory, startup-time, or battery measurement.",
          ],
          note:
            "A clean web preview means the file rendered in the current browser. It does not certify iOS, Android, React Native, or your production container.",
        },
        {
          heading: "Where Lottie works well—and where it does not",
          paragraphs: [
            "Lottie is often a strong fit for interface motion: icons, state transitions, onboarding illustrations, loaders, and short vector sequences that need programmatic playback. Vector-focused exports can scale cleanly, and code can control frames, speed, direction, and segments.",
            "It is a weaker fit for photographic motion, long video-like sequences, or compositions that depend on unsupported After Effects features. Embedded raster assets and dense keyframes can make a JSON file large; complex masks, effects, expressions, and 3D layers can create runtime differences.",
          ],
        },
        {
          heading: "A production handoff checklist",
          paragraphs: [
            "Treat previewing as the first gate in a wider handoff. Record the intended container, background, loop behavior, reduced-motion behavior, target players, and fallback. Then test the same file on representative low-end and current devices.",
          ],
          bullets: [
            "Confirm visible timing, clipping, transparency, fonts, and external assets.",
            "Compare web, iOS, and Android feature support for every detected advanced feature.",
            "Measure real startup, memory, and frame behavior in the target app.",
            "Keep the source composition and export settings with the JSON for future fixes.",
          ],
        },
      ],
      related: ["json-animation-tutorial", "lottie-vs-gif"],
    },
    ko: {
      title: "롯티란 무엇인가요? JSON 포맷을 이해하는 실전 가이드",
      description:
        "롯티 JSON 파일의 구성, 플레이어의 역할과 프로덕션 적용 전 확인해야 할 한계를 설명합니다.",
      summary:
        "롯티는 타이밍, 레이어, 도형, 변환과 에셋을 JSON으로 설명하는 포맷입니다. 플레이어가 런타임에서 이 데이터를 해석하며, JSON 자체는 영상이 아니고 웹 미리보기가 모든 플랫폼의 동일 동작을 보장하지도 않습니다.",
      sections: [
        {
          heading: "먼저 잡아야 할 개념",
          paragraphs: [
            "롯티 파일은 구조화된 애니메이션 데이터입니다. 최상위 필드는 컴포지션 크기, 프레임레이트, 시작·종료 프레임, 에셋과 레이어를 설명합니다. 각 레이어에는 변환, 도형, 마스크, 효과, 텍스트, 이미지 참조와 키프레임이 들어갈 수 있습니다.",
            "실제 화면을 만드는 주체는 JSON이 아니라 플레이어 라이브러리입니다. lottie-web은 브라우저 기술로 렌더링하고 iOS와 Android 플레이어는 각자의 구현을 사용합니다. 따라서 내보낸 파일만큼 플레이어 버전과 기능 지원 범위가 중요합니다.",
          ],
          bullets: [
            "w와 h는 소스 종횡비를 알려주며 최종 CSS 크기를 정하지는 않습니다.",
            "재생 시간은 (op − ip) ÷ fr로 계산할 수 있습니다.",
            "assets에서 내장 이미지, 외부 이미지와 프리컴프를 구분하세요.",
            "모든 런타임에서 같다고 가정하기 전에 레이어와 고급 기능을 확인하세요.",
          ],
        },
        {
          heading: "이 뷰어가 확인하는 범위",
          paragraphs: [
            "JSON 애니메이션 뷰어는 선택한 파일을 브라우저에서 읽고 최소 롯티 구조를 확인한 뒤 lottie-web으로 렌더링합니다. 메타데이터를 추출하고 레이어 트리를 만들며 플랫폼 민감 기능과 최적화 검토 항목을 찾습니다.",
            "성능 등급은 공개된 정적 휴리스틱입니다. 레이어 수, Expression, 효과, 마스크, 3D 사용, 내장 이미지와 프레임레이트를 가중 조합합니다. 어디를 조사할지 정하는 데는 유용하지만 FPS, 메모리, 시작 시간이나 배터리 측정값은 아닙니다.",
          ],
          note:
            "웹 미리보기가 정상이라는 것은 현재 브라우저에서 렌더링됐다는 뜻입니다. iOS, Android, React Native나 실제 프로덕션 컨테이너의 인증이 아닙니다.",
        },
        {
          heading: "잘 맞는 작업과 맞지 않는 작업",
          paragraphs: [
            "롯티는 아이콘, 상태 전환, 온보딩 일러스트, 로더처럼 짧고 제어 가능한 인터페이스 모션에 잘 맞습니다. 벡터 중심 파일은 선명하게 확장될 수 있고 코드에서 프레임, 속도, 방향과 구간을 제어할 수 있습니다.",
            "사진 기반 모션, 긴 영상형 시퀀스, 미지원 After Effects 기능에 의존하는 컴포지션에는 적합하지 않을 수 있습니다. 래스터 에셋과 조밀한 키프레임은 JSON을 크게 만들고 복잡한 마스크, 효과, Expression, 3D 레이어는 런타임 차이를 만들 수 있습니다.",
          ],
        },
        {
          heading: "프로덕션 인계 체크리스트",
          paragraphs: [
            "미리보기는 인계의 첫 관문으로 보세요. 목표 컨테이너, 배경, 반복 방식, 모션 감소 동작, 대상 플레이어와 대체 UI를 기록하고 저사양·최신 대표 기기에서 같은 파일을 테스트해야 합니다.",
          ],
          bullets: [
            "타이밍, 잘림, 투명도, 글꼴과 외부 에셋을 확인합니다.",
            "감지된 고급 기능의 웹·iOS·Android 지원을 비교합니다.",
            "실제 앱에서 시작 시간, 메모리와 프레임 동작을 측정합니다.",
            "수정을 위해 원본 컴포지션과 내보내기 설정을 JSON과 함께 보관합니다.",
          ],
        },
      ],
      related: ["json-animation-tutorial", "lottie-vs-gif"],
    },
  },
  "json-animation-tutorial": {
    en: {
      title: "Lottie Animation Workflow: From Composition to Verified Integration",
      description:
        "A practical Lottie workflow from motion planning and After Effects composition through JSON export, browser inspection, app integration, and target-runtime verification.",
      summary:
        "A production-ready animation starts with the state it needs to communicate. Plan its runtime contract, build an inspectable composition, export reproducibly, inspect the JSON, and measure the final experience in the target app.",
      sections: [
        {
          heading: "1. Define the motion and runtime contract",
          paragraphs: [
            "Start with the user-facing purpose of the motion and the state it communicates. Then record target platforms and player versions, container ratio, background, duration, loop mode, trigger, reduced-motion behavior, static fallback, and asset-loading policy. These decisions constrain the After Effects features you can safely use.",
          ],
          bullets: [
            "Set a frame-rate and file-size budget that you can check in the exported JSON and target app.",
            "Keep meaning available without motion and avoid delaying task completion.",
            "Prefer vector shapes when they fit, and list every required raster image and font.",
            "Check target-player support before relying on expressions or effects.",
          ],
        },
        {
          heading: "2. Build a composition that can be reviewed",
          paragraphs: [
            "Use clear layer names, simple parent relationships, and markers for segments that app code needs to control. Remove unused hidden layers. Keep the original composition with the export so visual changes can be made at the source instead of patching generated JSON by hand.",
            "Review masks, mattes, blend modes, effects, expressions, 3D layers, text, and gradients against the support matrix for each target player. Redesign or bake unsupported features, then compare the visual result with the source composition.",
          ],
          bullets: [
            "Name layers and markers for the states developers need to control.",
            "Retain markers when runtime code depends on their names.",
            "Document external asset paths and verify them from the deployed location.",
          ],
        },
        {
          heading: "3. Export reproducibly and inspect the JSON",
          paragraphs: [
            "Export with Bodymovin or another Lottie-compatible tool. Record exporter version and settings, source revision, and asset policy. Load the file into JSON Animation Viewer and compare its dimensions, frame range, duration, layers, assets, markers, and byte size with the handoff contract.",
            "Use the playback panel to inspect visible timing and clipping. The layer tree can reveal hidden layers, masks, effects, 3D flags, and parent relationships. If minimum structure validation fails, check JSON syntax and required composition fields first.",
          ],
          bullets: [
            "Change one export setting at a time and compare the resulting measurements.",
            "Treat analyzer suggestions as review prompts, then confirm each finding in the source.",
            "Read the score breakdown as a static heuristic, not as an FPS or memory benchmark.",
          ],
        },
        {
          heading: "4. Integrate and verify the actual experience",
          paragraphs: [
            "Use the starter snippet for the chosen framework, then supply the correct asset path and adapt lifecycle behavior, error handling, and accessibility. Verify initialization and cleanup remain paired when users navigate between screens.",
            "On representative target devices, measure download, parse, first frame, sustained playback, memory, and cleanup. Test slow networks, missing assets, light and dark backgrounds, different container sizes, and reduced-motion settings. A browser render alone cannot confirm native behavior.",
          ],
          bullets: [
            "Compare the deployed render against an approved visual reference.",
            "Provide equivalent text or state feedback when animation communicates meaning.",
            "Document known runtime differences and the fallback.",
            "Keep the source composition, exported JSON, measurements, and test environment together.",
          ],
        },
      ],
      related: ["what-is-lottie", "lottie-frame-rate-case"],
    },
    ko: {
      title: "롯티 애니메이션 워크플로우: 컴포지션부터 검증된 통합까지",
      description:
        "모션 기획과 After Effects 컴포지션부터 JSON 내보내기, 브라우저 분석, 앱 통합과 대상 런타임 검증까지 이어지는 실전 워크플로우입니다.",
      summary:
        "프로덕션 애니메이션은 전달할 상태를 정하는 데서 시작합니다. 런타임 조건을 기획하고 점검 가능한 컴포지션을 만든 뒤 JSON을 재현 가능하게 내보내고 대상 앱에서 측정하세요.",
      sections: [
        {
          heading: "1. 전달할 모션과 런타임 조건 정의",
          paragraphs: [
            "모션이 사용자에게 전달할 목적과 상태부터 정하세요. 대상 플랫폼과 플레이어 버전, 컨테이너 비율, 배경, 재생 시간, 반복 방식, 트리거, 동작 줄이기 설정, 정적 대체안과 에셋 로딩 정책도 기록합니다. 이 조건에 따라 After Effects에서 안전하게 사용할 수 있는 기능이 달라집니다.",
          ],
          bullets: [
            "프레임레이트와 파일 크기 예산을 정한 뒤 JSON과 대상 앱에서 확인합니다.",
            "중요한 의미는 모션 없이도 전달하고 작업 완료를 지연하지 않도록 합니다.",
            "벡터 도형이 맞으면 사용하고 필요한 래스터 이미지와 글꼴을 기록합니다.",
            "Expression과 효과를 사용하기 전에 대상 플레이어의 지원 여부를 확인합니다.",
          ],
        },
        {
          heading: "2. 검토 가능한 컴포지션 만들기",
          paragraphs: [
            "명확한 레이어 이름, 단순한 부모 관계와 앱 코드가 제어할 구간 마커를 사용하세요. 사용하지 않는 숨김 레이어는 제거합니다. 시각 변경은 생성된 JSON을 손으로 고치는 대신 원본 컴포지션에서 할 수 있도록 소스도 보관하세요.",
            "마스크, 매트, 블렌드 모드, 효과, Expression, 3D 레이어, 텍스트와 그라디언트가 대상 플레이어별 지원 범위에 포함되는지 확인합니다. 지원되지 않는 기능은 다시 설계하거나 베이크하고 화면 결과를 비교합니다.",
          ],
          bullets: [
            "개발자가 제어할 상태에 맞춰 레이어와 마커 이름을 정합니다.",
            "런타임 코드가 참조하는 구간 마커는 유지합니다.",
            "외부 에셋 경로를 기록하고 배포 위치에서 요청되는지 확인합니다.",
          ],
        },
        {
          heading: "3. 재현 가능하게 내보내고 JSON 점검",
          paragraphs: [
            "Bodymovin 등 호환 도구로 내보내고 도구 버전과 설정, 원본 리비전, 에셋 정책을 기록합니다. JSON 애니메이션 뷰어에서 크기, 프레임 범위, 재생 시간, 레이어, 에셋, 마커와 바이트 수를 인계 조건과 비교하세요.",
            "재생 화면으로 보이는 타이밍과 잘림을 확인하고 레이어 트리에서 숨김 레이어, 마스크, 효과, 3D 플래그와 부모 관계를 살펴봅니다. 최소 구조 검사에 실패하면 JSON 문법과 필수 컴포지션 필드부터 확인하세요.",
          ],
          bullets: [
            "한 번에 하나의 내보내기 설정을 바꾸고 결과를 비교합니다.",
            "분석 제안은 검토 신호로 보고 원본 컴포지션에서 사실을 확인합니다.",
            "분석 점수는 정적 휴리스틱이며 FPS나 메모리 벤치마크가 아닙니다.",
          ],
        },
        {
          heading: "4. 실제 앱 경험 통합과 검증",
          paragraphs: [
            "대상 프레임워크용 시작 코드를 참고해 실제 에셋 경로와 생명주기, 오류 처리, 접근성을 반영하세요. 화면 이동 때 플레이어 초기화와 정리가 짝을 이루는지 확인합니다.",
            "대표 기기에서 다운로드, 파싱, 첫 프레임, 지속 재생, 메모리와 종료 후 정리를 측정합니다. 느린 네트워크, 누락 에셋, 밝고 어두운 배경, 컨테이너 크기와 동작 줄이기 설정도 시험하세요. 브라우저 렌더만으로 네이티브 동작을 확인할 수 없습니다.",
          ],
          bullets: [
            "배포 렌더를 승인된 시각 기준과 비교합니다.",
            "모션이 의미를 전달한다면 동등한 텍스트나 상태 피드백을 제공합니다.",
            "런타임 차이와 대체안을 문서화합니다.",
            "원본 컴포지션, JSON, 측정값과 테스트 환경을 함께 보관합니다.",
          ],
        },
      ],
      related: ["what-is-lottie", "lottie-frame-rate-case"],
    },
  },
  "lottie-vs-gif": {
    en: {
      title: "Lottie vs GIF: Choose by Evidence, Not Format Hype",
      description:
        "Compare Lottie and GIF by content type, delivery, control, compatibility, accessibility, and measured production cost.",
      summary:
        "Neither format wins every case. Lottie can provide vector scaling and playback control; GIF provides broad native playback. Real asset composition and target-runtime measurements decide the better choice.",
      sections: [
        {
          heading: "Start with the content, not a size multiplier",
          paragraphs: [
            "A vector Lottie icon may be much smaller than a raster frame sequence, but a Lottie file with embedded images and dense keyframes may not be. A short, optimized GIF can also be acceptable when native playback and simple distribution matter more than interaction.",
            "Export both candidates from the same visual source and compare transferred bytes, decoded memory, first meaningful frame, CPU or frame behavior, and visual quality in the real container. Generic claims such as “five times smaller” are not substitutes for measuring the actual assets.",
          ],
        },
        {
          heading: "Capability comparison",
          paragraphs: [
            "Lottie exposes timeline controls: play, pause, direction, speed, frame seeking, markers, and segments. That makes it useful for stateful interface motion. GIF plays a frame sequence and usually needs no additional player library.",
          ],
          bullets: [
            "Choose Lottie for controllable vector motion when target players support the exported features.",
            "Choose GIF when broad native display and a simple, non-interactive loop are the main requirements.",
            "Choose video for photographic or long frame-based motion where modern codecs fit better.",
          ],
        },
        {
          heading: "Compatibility and operational cost",
          paragraphs: [
            "GIF support is mature, but it offers limited playback control and can be inefficient for color-rich motion. Lottie requires a player and feature compatibility varies across web, iOS, and Android. The application must also manage player version, initialization, cleanup, and failure states.",
            "Use the viewer's compatibility panel to identify features that deserve platform review. Then test the chosen player versions on real targets; a browser render does not settle a native-platform decision.",
          ],
        },
        {
          heading: "Accessibility and a decision record",
          paragraphs: [
            "For either format, decide whether motion is informative or decorative. Respect reduced-motion preferences, avoid harmful flashing, provide text or static alternatives when the animation communicates state, and prevent endless motion from blocking task completion.",
            "Record why the format was selected, the measured artifact sizes, player versions, devices tested, fallback, and owner. That evidence is more reusable than a format-wide rule.",
          ],
        },
      ],
      related: ["what-is-lottie", "json-animation-tutorial"],
    },
    ko: {
      title: "롯티 vs GIF: 포맷 홍보가 아니라 근거로 선택하기",
      description:
        "콘텐츠 유형, 전달 방식, 제어, 호환성, 접근성과 실제 프로덕션 비용으로 롯티와 GIF를 비교합니다.",
      summary:
        "모든 경우에 이기는 포맷은 없습니다. 롯티는 벡터 확장과 재생 제어에 유리할 수 있고 GIF는 폭넓은 기본 재생을 제공합니다. 실제 에셋 구성과 대상 런타임 측정이 더 나은 선택을 결정합니다.",
      sections: [
        {
          heading: "크기 배수보다 콘텐츠에서 시작",
          paragraphs: [
            "벡터 롯티 아이콘은 래스터 프레임 시퀀스보다 훨씬 작을 수 있지만 내장 이미지와 조밀한 키프레임이 있는 롯티는 그렇지 않을 수 있습니다. 네이티브 재생과 단순 배포가 상호작용보다 중요하다면 짧게 최적화한 GIF도 합리적일 수 있습니다.",
            "같은 시각 원본에서 두 후보를 내보내고 실제 컨테이너에서 전송 바이트, 디코딩 메모리, 첫 유효 프레임, CPU·프레임 동작과 시각 품질을 비교하세요. “5배 작다” 같은 일반 주장은 실제 에셋 측정을 대신하지 못합니다.",
          ],
        },
        {
          heading: "기능 비교",
          paragraphs: [
            "롯티는 재생, 일시정지, 방향, 속도, 프레임 이동, 마커와 구간 같은 타임라인 제어를 제공합니다. 상태를 가진 인터페이스 모션에 유용합니다. GIF는 프레임 시퀀스를 재생하며 보통 별도 플레이어가 필요 없습니다.",
          ],
          bullets: [
            "대상 플레이어가 내보낸 기능을 지원하고 제어 가능한 벡터 모션이 필요하면 롯티를 검토합니다.",
            "단순 반복과 폭넓은 기본 표시가 핵심이면 GIF를 검토합니다.",
            "사진 기반 또는 긴 프레임 모션에는 최신 코덱의 영상 포맷을 검토합니다.",
          ],
        },
        {
          heading: "호환성과 운영 비용",
          paragraphs: [
            "GIF 지원은 성숙했지만 재생 제어가 제한적이고 색상이 많은 모션에는 비효율적일 수 있습니다. 롯티는 플레이어가 필요하고 웹, iOS, Android의 기능 지원이 다릅니다. 앱은 플레이어 버전, 초기화, 정리와 실패 상태도 관리해야 합니다.",
            "뷰어의 호환성 패널로 플랫폼 검토가 필요한 기능을 찾은 다음 실제 대상에서 선택한 플레이어 버전을 시험하세요. 브라우저 렌더 한 번으로 네이티브 플랫폼 결정을 끝낼 수 없습니다.",
          ],
        },
        {
          heading: "접근성과 결정 기록",
          paragraphs: [
            "어떤 포맷이든 모션이 정보를 전달하는지 장식인지 결정하세요. 모션 감소 설정을 존중하고 위험한 깜빡임을 피하며 상태를 전달하는 애니메이션에는 텍스트나 정적 대체안을 제공합니다.",
            "선택 이유, 측정한 파일 크기, 플레이어 버전, 테스트 기기, 대체안과 담당자를 기록하세요. 이 근거가 포맷 전체를 일반화한 규칙보다 재사용 가치가 높습니다.",
          ],
        },
      ],
      related: ["what-is-lottie", "json-animation-tutorial"],
    },
  },
  "best-lottie-resources": {
    en: {
      title: "How to Evaluate Lottie Resources, Tools, and Libraries",
      description:
        "A durable checklist for choosing Lottie assets, exporters, players, optimizers, and documentation without relying on a static best-of list.",
      summary:
        "Resource lists age quickly. Evaluate a Lottie tool or asset by license, provenance, maintenance, runtime fit, export reproducibility, privacy, and measurable output.",
      sections: [
        {
          heading: "Asset libraries: license before aesthetics",
          paragraphs: [
            "An attractive preview does not establish the right to use an animation. Open the license for the specific asset, identify whether attribution or commercial restrictions apply, and preserve the license text or receipt with the downloaded file. Do not assume a platform-wide label covers every contributor upload.",
          ],
          bullets: [
            "Record author, asset URL, download date, license, and any modifications.",
            "Inspect external image and font references before using confidential or offline environments.",
            "Run the JSON through the viewer and compare its structure with your runtime requirements.",
          ],
        },
        {
          heading: "Creation and export tools",
          paragraphs: [
            "Choose an exporter that fits the source workflow and produces reproducible artifacts. Record the source application, plugin version, export settings, and unsupported-feature warnings. Keep the editable source; JSON alone is a poor place to repair motion design.",
            "For browser editors or conversion services, review upload behavior and retention before submitting client work. A tool being convenient does not make its data boundary appropriate for confidential assets.",
          ],
        },
        {
          heading: "Player libraries and maintenance signals",
          paragraphs: [
            "Select a player for the actual framework and target versions. Review official documentation, supported features, release history, unresolved issues, license, bundle impact, server-rendering constraints, and cleanup API. Pin a tested version instead of relying on an unbounded latest release.",
          ],
          bullets: [
            "Build a minimal integration in the target app, not only an online sandbox.",
            "Test multiple animations, missing assets, route changes, and reduced-motion behavior.",
            "Document the upgrade owner and regression set.",
          ],
        },
        {
          heading: "Optimization tools need before-and-after evidence",
          paragraphs: [
            "An optimizer can remove precision or structure that the animation depends on. Keep the original, compare visible output and metadata, and measure the result in the target player. A smaller JSON is not automatically better if it changes timing, paths, markers, or platform compatibility.",
            "Use JSON Animation Viewer to compare facts and static signals, then use application profiling for runtime claims. The two forms of evidence answer different questions.",
          ],
        },
      ],
      related: ["json-animation-tutorial", "lottie-frame-rate-case"],
    },
    ko: {
      title: "롯티 리소스·도구·라이브러리를 평가하는 방법",
      description:
        "금방 낡는 추천 목록 대신 롯티 에셋, 내보내기 도구, 플레이어, 최적화 도구와 문서를 선택하는 지속 가능한 체크리스트입니다.",
      summary:
        "리소스 추천 목록은 빠르게 낡습니다. 라이선스, 출처, 유지보수, 런타임 적합성, 재현 가능한 내보내기, 개인정보 경계와 측정 결과로 도구와 에셋을 평가하세요.",
      sections: [
        {
          heading: "에셋 라이브러리: 디자인보다 라이선스 먼저",
          paragraphs: [
            "보기 좋은 미리보기만으로 사용 권리가 생기지는 않습니다. 해당 에셋의 라이선스를 열어 표시 의무와 상업적 제한을 확인하고, 라이선스 문구나 구매 증빙을 파일과 함께 보관하세요. 플랫폼의 대표 라벨이 모든 기여자 업로드에 적용된다고 가정하면 안 됩니다.",
          ],
          bullets: [
            "작가, 에셋 URL, 다운로드 날짜, 라이선스와 수정 내역을 기록합니다.",
            "기밀 또는 오프라인 환경에서 쓰기 전에 외부 이미지와 글꼴 참조를 확인합니다.",
            "JSON을 뷰어로 검사해 구조가 대상 런타임 요구와 맞는지 비교합니다.",
          ],
        },
        {
          heading: "제작과 내보내기 도구",
          paragraphs: [
            "소스 워크플로우에 맞고 재현 가능한 결과를 만드는 내보내기 도구를 선택하세요. 원본 앱, 플러그인 버전, 내보내기 설정과 미지원 기능 경고를 기록합니다. 편집 가능한 원본도 보관해야 합니다. JSON만으로 모션 디자인을 고치기는 어렵습니다.",
            "브라우저 편집기나 변환 서비스를 쓸 때는 클라이언트 작업을 제출하기 전에 업로드와 보존 방식을 확인하세요. 편리하다는 이유만으로 기밀 에셋에 적합한 데이터 경계가 되지는 않습니다.",
          ],
        },
        {
          heading: "플레이어 라이브러리와 유지보수 신호",
          paragraphs: [
            "실제 프레임워크와 대상 버전에 맞는 플레이어를 고르세요. 공식 문서, 지원 기능, 릴리스 이력, 미해결 이슈, 라이선스, 번들 영향, 서버 렌더링 제약과 정리 API를 검토합니다. 무제한 최신 버전보다 테스트한 버전을 고정하는 편이 안전합니다.",
          ],
          bullets: [
            "온라인 샌드박스만 보지 말고 대상 앱에 최소 통합을 만듭니다.",
            "여러 애니메이션, 누락 에셋, 화면 이동과 모션 감소 동작을 시험합니다.",
            "업그레이드 담당자와 회귀 테스트 세트를 문서화합니다.",
          ],
        },
        {
          heading: "최적화 도구에는 전후 근거가 필요",
          paragraphs: [
            "최적화 도구는 애니메이션이 의존하는 정밀도나 구조를 제거할 수 있습니다. 원본을 보관하고 시각 결과와 메타데이터를 비교한 뒤 대상 플레이어에서 측정하세요. JSON이 작아져도 타이밍, 경로, 마커나 플랫폼 호환성이 바뀌면 더 나은 결과가 아닙니다.",
            "JSON 애니메이션 뷰어로 사실값과 정적 신호를 비교하고, 실제 런타임 주장은 앱 프로파일링으로 확인하세요. 두 근거는 서로 다른 질문에 답합니다.",
          ],
        },
      ],
      related: ["json-animation-tutorial", "lottie-frame-rate-case"],
    },
  },
  "lottie-frame-rate-case": {
    en: {
      title: "Lottie frame-rate bug: why setting 60 fps halves a 3-second animation",
      description:
        "Reproduce a real Lottie timing failure, compare the original, broken, and corrected JSON files, and see which frame-based fields must change.",
      summary:
        "Changing a Lottie file from 30 to 60 fps without retiming its frames shortens a 3-second animation to 1.5 seconds. These downloadable fixtures reproduce the regression and show the measurements before and after correction.",
      sections: [
        {
          heading: "Reproduce the timing regression",
          paragraphs: [
            "Start with the included Signal Pulse JSON. Its composition runs at 30 frames per second from frame 0 to frame 90, so (90 − 0) ÷ 30 gives 3 seconds. Make one edit and change only fr from 30 to 60. The frame range and keyframes stay in place, so the same file now lasts 1.5 seconds. A keyframe at frame 45 also moves from 1.5 seconds to 0.75 seconds.",
            "This is a controlled fixture, not a claim about an external production file. The examples page loads and analyzes the exact downloads below with the same analyzer used by the viewer.",
          ],
          links: [
            { label: "Download the 30 fps baseline", href: "/lottie-samples/signal-pulse.json", download: true },
            { label: "Download the fr-only 60 fps regression", href: "/lottie-samples/signal-pulse-60fps-mismatch.json", download: true },
            { label: "Open the interactive comparison", href: "/examples#frameRateMismatch" },
          ],
        },
        {
          heading: "Compare the published files",
          paragraphs: [
            "The byte counts below are the UTF-8 sizes of the published JSON files, including the final newline. Duration, frame rate, frame count, and score come from the viewer's static analyzer. The samples share a 360 × 240 composition and two shape layers.",
          ],
          comparison: {
            caption: "Signal Pulse frame-rate experiment results",
            columns: ["fr", "Frames", "Duration", "JSON bytes", "Static score"],
            rows: [
              { label: "30 fps baseline", values: ["30", "90", "3.00 s", "9,106", "100 / 100"] },
              { label: "60 fps, fr changed only", values: ["60", "90", "1.50 s", "9,106", "97 / 100"] },
              { label: "60 fps, timeline retimed", values: ["60", "180", "3.00 s", "9,117", "97 / 100"] },
            ],
          },
          links: [
            { label: "Download the corrected 60 fps JSON", href: "/lottie-samples/signal-pulse-60fps.json", download: true },
          ],
        },
        {
          heading: "Correct the frame timeline, not just the label",
          paragraphs: [
            "For this 30-to-60 fps conversion, double the frame-based timing values while keeping the intended real-time duration. In the corrected fixture, the composition out point changes from 90 to 180, layer ranges are extended, keyframes move from frames 15, 45, and 75 to 30, 90, and 150, and marker times and durations are doubled. The frame-rate value changes to 60.",
            "After export, verify the duration formula again and compare a moment in seconds, not only a raw frame number. At 1.5 seconds, the baseline is at frame 45 and the corrected 60 fps file is at frame 90. Re-open the animation in the intended player because feature support and visual interpolation can vary by runtime.",
          ],
        },
        {
          heading: "What this experiment does—and does not—measure",
          paragraphs: [
            "The static score falls from 100 to 97 for both 60 fps files because the analyzer assigns a cost to the frame-rate value. It does not measure dropped frames, CPU use, memory, battery, or perceived smoothness. The corrected file is 11 bytes larger than the baseline in this sample. That difference is not evidence of a runtime performance change.",
            "The fixture has two vector shape layers, no external assets, and five keyframes per animated property. It demonstrates timing math and analyzer output in a reproducible browser example. It does not establish that 60 fps is preferable for every animation or that a browser preview certifies a native app.",
          ],
          note:
            "To reproduce the reported figures, use the three JSON downloads on the examples page. The measurements are specific to these files and the viewer's analyzer rules.",
          links: [
            { label: "View all sample files and measurements", href: "/examples" },
            { label: "Read the analyzer methodology", href: "/methodology" },
          ],
        },
      ],
      related: ["json-animation-tutorial", "what-is-lottie"],
    },
    ko: {
      title: "롯티 프레임레이트 오류: 3초 애니메이션이 1.5초가 된 이유",
      description:
        "롯티 타이밍 오류를 직접 재현하고 원본·오류·수정 JSON의 측정값을 비교해 함께 바꿔야 할 프레임 필드를 확인합니다.",
      summary:
        "롯티 파일의 30 fps를 60 fps로 바꾸면서 프레임 타임라인을 그대로 두면 3초 애니메이션이 1.5초로 짧아집니다. 내려받을 수 있는 샘플로 오류와 수정 전후 측정값을 재현해 보세요.",
      sections: [
        {
          heading: "재생 시간 오류 재현하기",
          paragraphs: [
            "포함된 Signal Pulse JSON으로 시작합니다. 컴포지션은 초당 30프레임이며 0프레임부터 90프레임까지 재생하므로 (90 − 0) ÷ 30 = 3초입니다. 파일을 복제하고 fr만 30에서 60으로 바꾸세요. 프레임 범위와 키프레임은 그대로라서 재생 시간은 1.5초가 됩니다. 45프레임 키프레임도 1.5초가 아니라 0.75초 지점으로 이동합니다.",
            "외부 제품 파일에서 발생했다고 주장하는 사례가 아니라, 같은 입력과 분석기로 누구나 확인할 수 있도록 만든 실험입니다. 샘플 실험 페이지는 아래 다운로드와 뷰어가 사용하는 동일한 분석기로 측정합니다.",
          ],
          links: [
            { label: "30 fps 기준 JSON 다운로드", href: "/lottie-samples/signal-pulse.json", download: true },
            { label: "fr만 바꾼 60 fps 오류 JSON 다운로드", href: "/lottie-samples/signal-pulse-60fps-mismatch.json", download: true },
            { label: "인터랙티브 비교 열기", href: "/examples#frameRateMismatch" },
          ],
        },
        {
          heading: "공개된 JSON 파일의 측정값 비교",
          paragraphs: [
            "바이트는 마지막 줄바꿈을 포함해 공개 JSON 파일의 UTF-8 크기로 측정했습니다. 재생 시간, 프레임레이트, 프레임 수와 점수는 뷰어의 정적 분석기 결과입니다. 세 파일은 360 × 240 컴포지션과 도형 레이어 2개를 공유합니다.",
          ],
          comparison: {
            caption: "Signal Pulse 프레임레이트 실험 결과",
            columns: ["fr", "프레임", "재생 시간", "JSON 바이트", "정적 점수"],
            rows: [
              { label: "30 fps 기준 파일", values: ["30", "90", "3.00초", "9,106", "100 / 100"] },
              { label: "fr만 바꾼 60 fps", values: ["60", "90", "1.50초", "9,106", "97 / 100"] },
              { label: "타임라인을 수정한 60 fps", values: ["60", "180", "3.00초", "9,117", "97 / 100"] },
            ],
          },
          links: [
            { label: "수정된 60 fps JSON 다운로드", href: "/lottie-samples/signal-pulse-60fps.json", download: true },
          ],
        },
        {
          heading: "프레임레이트 값뿐 아니라 타임라인 수정하기",
          paragraphs: [
            "이 30 fps → 60 fps 변환에서 의도한 실제 재생 시간을 유지하려면 프레임 단위 시간값을 두 배로 늘려야 합니다. 수정된 샘플은 컴포지션 종료 프레임을 90에서 180으로 바꾸고, 레이어 범위를 늘리며, 키프레임 15·45·75를 30·90·150으로 이동합니다. 마커의 시점과 길이도 두 배로 늘리고 프레임레이트를 60으로 변경했습니다.",
            "내보낸 뒤 재생 시간 공식을 다시 확인하고 프레임 번호가 아니라 초 단위의 같은 시점을 비교하세요. 1.5초 지점은 기준 파일에서 45프레임, 수정된 60 fps 파일에서 90프레임입니다. 기능 지원과 보간 결과는 런타임에 따라 다를 수 있으므로 대상 플레이어에서도 다시 확인합니다.",
          ],
        },
        {
          heading: "이 실험이 측정하는 범위와 한계",
          paragraphs: [
            "정적 점수는 분석기가 프레임레이트 값에 비용을 부여하기 때문에 두 60 fps 파일 모두 100에서 97로 내려갑니다. 실제 프레임 누락, CPU, 메모리, 배터리나 부드럽게 느껴지는 정도를 측정하지 않습니다. 수정 파일은 이 샘플에서 기준보다 11바이트 큽니다. 이 크기 차이로 런타임 성능 변화를 주장할 수는 없습니다.",
            "샘플에는 벡터 도형 레이어 2개, 외부 에셋 없음, 애니메이션 속성별 키프레임 5개가 있습니다. 재현 가능한 브라우저 실험에서 타이밍 계산과 분석 결과를 보여주지만 모든 애니메이션에서 60 fps가 낫다거나 브라우저 미리보기가 네이티브 앱을 인증한다는 뜻은 아닙니다.",
          ],
          note:
            "표의 수치를 재현하려면 샘플 실험 페이지에서 세 JSON을 내려받아 비교하세요. 측정값은 이 샘플과 뷰어의 분석 규칙에 한정됩니다.",
          links: [
            { label: "전체 샘플 파일과 측정 결과 보기", href: "/examples" },
            { label: "분석 방법과 한계 읽기", href: "/methodology" },
          ],
        },
      ],
      related: ["json-animation-tutorial", "what-is-lottie"],
    },
  },
};

export const BLOG_SLUGS = Object.keys(posts);

export function getBlogPost(slug: string, locale: string): BlogPost {
  const localized = posts[slug];
  const dates = postDates[slug];
  if (!localized || !dates) {
    throw new Error(`Unknown blog slug: ${slug}`);
  }

  const language: BlogLocale = locale === "ko" ? "ko" : "en";
  return {
    slug,
    datePublished: dates.published,
    dateModified: dates.modified,
    ...localized[language],
  };
}
