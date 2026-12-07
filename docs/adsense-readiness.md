# AdSense readiness runbook

## 2026년 12월 7일 재심사 준비

- AdSense 사이트 상세의 사유는 `가치가 별로 없는 콘텐츠`다. `ads.txt`는 계정 화면에서 별도로 `찾을 수 없음`을 표시했다. 운영 도메인의 파일은 HTTPS에서 `200 text/plain`이고, HTTP 및 www 요청도 해당 파일로 연결된다.
- 영문과 한글 홈은 원본 Signal Pulse 샘플과 정적 분석 결과를 처음부터 제공한다. `/examples`와 `/ko/examples`에 마커, 프레임레이트, 마스크를 비교하는 증거와 재현용 JSON을 연결했다.
- 로컬 운영 빌드에서 공통 로딩 화면이 JavaScript 없이 페이지 본문을 숨기는 동작을 재현했다. 해당 경계를 제거하고 JavaScript를 꺼도 표시되는 본문과 분석 결과를 테스트한다.
- 사이트 소유 확인은 `google-adsense-account` 메타 태그와 루트 `ads.txt`로 할 수 있다. 광고 게재는 기본 비활성 상태다.
- 게재할 때는 AdSense에서 사이트 상태가 `준비됨`인지 확인한다. Google 인증 CMP를 설정하고 지역별 동의·철회와 전체 문서 로드 및 클라이언트 내 이동에서의 광고 노출을 검증한 뒤 `ADSENSE_SERVING_ENABLED=true`로 운영 빌드한다. Auto ads를 사용한다면 뷰어, 소개, FAQ, 블로그 목록, 법적 고지와 오류 화면에 광고가 표시되지 않도록 게재 위치를 설정하고 다시 확인한다.

Last reviewed: 2026-07-26

This checklist reduces known site-quality and consent risks. It does not guarantee Google AdSense approval; Google makes the final decision.

## Current decision context

- The AdSense review reason observed on 2026-07-26 was “low value content.”
- Site ownership was verified.
- `ads.txt` was reachable in the live audit. Recheck it after every domain or deployment change.
- Search traffic was growing, but traffic volume alone does not resolve a content-value rejection.

## Technical quality gate

- [ ] Every URL in `sitemap.xml` returns the intended `200` page.
- [ ] Unknown URLs return `404` and do not render a localized homepage fallback.
- [ ] English pages use `lang="en"` and Korean pages use `lang="ko"`.
- [ ] Every indexable page has a self-referencing canonical URL.
- [ ] English and Korean counterparts expose reciprocal hreflang links.
- [ ] Blog article structured data uses the article's canonical localized URL.
- [ ] Visible publication and revision dates match structured data and repository history.
- [ ] Direct loads of legal, error, and unknown routes do not initiate the AdSense script; separately test client navigation from a page where advertising code has already executed.
- [ ] `ads.txt` contains the authorized publisher entry and returns `200` as plain text.

## Content-value gate

- [ ] Every indexable route has a distinct purpose, title, description, and substantive body.
- [ ] Korean article bodies are genuinely localized, not English text inside a Korean shell.
- [ ] Product claims describe implemented behavior and documented limits.
- [ ] Performance and compatibility outputs link to a transparent methodology.
- [ ] Numeric comparisons, benchmarks, company-usage claims, and “always/never” promises have evidence or are removed.
- [ ] Navigation, About, Guide, FAQ, Methodology, Privacy, Terms, and Blog agree on current functionality.
- [ ] Thin, duplicate, placeholder, or broken pages are removed from the sitemap until ready.

## Privacy and advertising gate

- [ ] The Privacy Policy distinguishes local JSON parsing from hosting, advertising, and external-asset requests.
- [ ] A Google-certified consent management platform is configured before serving ads where Google requires consent for users in the EEA, UK, and Switzerland.
- [ ] Consent choices are tested for accept, reject, and later withdrawal.
- [ ] Ad behavior is tested without assuming that browser cookie controls replace a required consent flow.
- [ ] Provider names and data-use descriptions match the live implementation.

## Release and resubmission

- [ ] Run unit tests, lint, production build, and end-to-end tests.
- [ ] Crawl all sitemap URLs in the production build and inspect status, language, canonical, and hreflang output.
- [ ] Visually inspect representative English and Korean desktop and mobile pages.
- [ ] Deploy only with owner authorization.
- [ ] Request Search Console indexing for repaired or newly substantive pages.
- [ ] Allow the deployed pages to be crawled before requesting another AdSense review.
- [ ] Record the deployed commit and the date the AdSense review was requested.

## Rollback

If a release introduces broken routes, incorrect localization, consent failure, or accidental ad initialization on a directly excluded page:

1. Stop the review request if it has not been submitted.
2. Restore the last verified deployment.
3. Capture the failing URL and evidence.
4. Fix and rerun every applicable gate before redeploying.
