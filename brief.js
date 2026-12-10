// A stored editorial brief takes precedence over extracts from an older report.
const editorialBriefs = { 'Ftu1sQIBPYc': {
      lead: "메타의 잉여 연산 용량 임대를 두고 AI 투자 둔화와 추가 투자 재원 확보라는 해석이 갈립니다. 진행자는 메모리 수요와 이익 전망이 유지된다면 반도체주 하락을 기회로 봅니다.",
      issues: [
        { title: "메타의 연산 용량 임대가 왜 반도체주를 흔들었나", summary: "메타가 남는 AI 연산 용량을 외부에 제공한다는 소식에 시장은 신규 설비투자가 줄 수 있다고 반응했습니다. 영상에 따르면 메타 주가는 오른 반면 마이크론과 한국 메모리주는 하락했습니다." },
        { title: "투자 둔화인가, 남는 설비의 수익화인가", summary: "D. 데이비슨은 현금흐름 부담과 자체 AI 사업 부진을 의심했습니다. 제프리스는 메타가 쓰지 않는 용량 35%를 임대해 다음 투자의 재원을 마련할 수 있다고 봤습니다. 진행자는 후자에 무게를 두며 메모리 업체의 이익 전망을 강조했습니다." },
        { title: "클라우드 업체에는 대형 고객이 잠재적 경쟁자", summary: "메타와의 장기 계약은 코어위브·네비우스의 수요 근거입니다. 반면 번스타인은 고객사가 자체 데이터센터를 늘리면 외부 업체의 역할이 줄 수 있다고 봤습니다. 같은 계약을 두고 단기 매출과 장기 경쟁 위험을 나눠 볼 대목입니다." },
        { title: "반도체 조정 뒤 어디를 볼 것인가", summary: "인터뷰에서 폴은 메모리주에 높아진 기대와 소비재·주택건설주의 상대적 저평가를 짚었습니다. 리는 가치주에는 ETF로 접근하고 대형 기술주는 개별 기업의 AI 수익성을 따져 고르는 방식을 제시했습니다." },
        { title: "스페이스X 휴대폰 구상이 통신사에 던진 질문", summary: "영상 말미에는 퀄컴 칩 기반의 AI 휴대폰 시제품 소식이 나옵니다. 진행자는 위성망을 가진 스페이스X가 단말기까지 확장할 가능성과 기존 통신사에 미칠 영향을 연결해 설명했습니다." }
      ],
      market: ["미국 빅테크의 설비투자가 둔화하면 한국 메모리 업체의 주문에도 부담입니다. 삼성전자·SK하이닉스의 투자 가설은 메타의 임대 발표 이후에도 실제 발주가 유지되는지에 달려 있습니다."],
      checks: ["기회 조건은 설비투자와 메모리 주문 유지입니다. 다음 실적 발표에서 메타의 투자 계획과 메모리 업체의 이익 전망을 함께 확인하세요.", "투자 계획 하향과 주문 둔화가 겹치면 진행자의 저가 매수 논리는 약해집니다."],
      watch: ["장기 계약이 메모리 수요의 근거라면, 클라우드 업체에는 왜 경쟁 위험도 될까요?", "진행자와 인터뷰이가 같은 주가 하락을 다르게 해석하는 근거는 무엇인가요?"]
    } };
const briefCache = new WeakMap();

function archiveBrief(report) {
  if (report.brief?.lead) return report.brief;
  if (editorialBriefs[report.id]) return editorialBriefs[report.id];
  if (briefCache.has(report)) return briefCache.get(report);
  const source = (report.content || '').split(/^#{2,3} .*댓글.*$/m)[0];
  const sections = [];
  let section = { title: '', lines: [] };
  for (const line of source.split('\n')) {
    const heading = line.match(/^#{2,3} (.+)/);
    if (heading) {
      section = { title: heading[1].replace(/^\d+[.)]\s*/, ''), lines: [] };
      sections.push(section);
    } else if (line.trim() && !/^(?:---|#|\|[- :|]+\|)/.test(line)) {
      section.lines.push(line.replace(/^[-*> ]+/, '').replace(/\*\*/g, '').trim());
    }
  }
  const intro = sections.find(s => /^(핵심( 메시지)?$|한 줄 요약|시장 한 줄 요약|시황 요약)/.test(s.title));
  const topics = sections.filter(s => s !== intro && s.lines.length && !/댓글|인용구|채널 정보|메타데이터/.test(s.title));
  const entries = topics.flatMap(s => {
    const issues = [];
    const prose = [];
    let inTable = false;
    for (const line of s.lines) {
      if (!line.startsWith('|')) {
        prose.push(line);
        inTable = false;
        continue;
      }
      if (!inTable) { inTable = true; continue; } // Column headings
      const cells = line.split('|').map(x => x.trim()).filter(Boolean);
      if (cells.length > 1) issues.push({title: cells.slice(0,-1).join(' · '), detail: cells.at(-1)});
    }
    if (prose.length) issues.unshift({title:s.title, detail:prose.slice(0,3).join(' ')});
    return issues;
  });
  const lead = intro?.lines.find(l => !l.startsWith('|')) || entries[0]?.detail || report.title;
  const brief = {lead, issues:entries.filter(e => !/인상적 발언|종합 평가/.test(e.title)).map(e => ({title:e.title, summary:e.detail})), legacy:true};
  const themes = [
    [/메모리|HBM|D램|디램/i, '메모리 가격과 출하량이 함께 오르는지, 증설로 공급이 늘어나는지 확인하세요.', '영상은 메모리 수요와 공급 중 어느 쪽을 더 중요한 근거로 보나요?'],
    [/관세|수출 규제/, '적용 품목·시행일과 기업의 비용 전가 가능성을 함께 확인하세요.', '영상에 등장하는 통상 조치는 제안 단계인가요, 이미 시행 중인가요?'],
    [/국채|금리|연준/, '정책금리 전망이 바뀔 때 시장금리와 기업의 조달 비용도 같은 방향으로 움직이는지 보세요.', '금리 변화가 어떤 업종의 이익이나 가치평가에 먼저 영향을 주나요?'],
    [/환율|원화|달러 약세/, '원화 기준 수익을 볼 때 자산 가격 변화와 환율 효과를 나눠 보세요.', '환율 변화가 수출 매출과 수입 비용에 각각 어떻게 작용하나요?'],
    [/ISA|절세/, '자금이 필요한 시점과 계좌 유지 조건을 대조하세요.', '계좌의 절세 효과와 ETF 자체의 위험은 어떻게 구분하나요?'],
    [/유가|원유/, '유가 변동이 매출을 늘리는 기업과 원가 부담을 받는 기업을 구분하세요.', '영상은 유가 변화가 공급 차질과 수요 변화 중 어디에서 비롯됐다고 보나요?']
  ];
  const focus = [lead, ...entries.slice(0,4).map(e => e.title)].join(' ');
  const matched = themes.filter(([pattern]) => pattern.test(focus)).slice(0,2);
  brief.checks = matched.map(t => t[1]);
  brief.watch = matched.map(t => t[2]);
  const market = entries.slice(3).find(e => /한국|국내|미국|중국|환율|코스피|연준|관세|금리/.test(e.title));
  if (market) brief.market = [market.title + ' — ' + market.detail];
  briefCache.set(report, brief);
  return brief;
}

function renderIssues(b) {
  if (!b.issues?.length) return '';
  const item = i => '<article><h4>' + escapeHtml(i.title) + '</h4><p>' + escapeHtml(i.summary) + '</p></article>';
  const more = b.issues.length > 3 ? '<details><summary>나머지 이슈 ' + (b.issues.length-3) + '개 보기</summary>' + b.issues.slice(3).map(item).join('') + '</details>' : '';
  return '<section class="issue-list"><h3>영상 내용 · 이슈별 요약</h3>' + b.issues.slice(0,3).map(item).join('') + more + '</section>';
}

function renderBrief(report) {
  const b = archiveBrief(report);
  const group = (title, items) => Array.isArray(items) && items.length
    ? '<section><h3>' + title + '</h3><ul>' + items.map(x => '<li>' + escapeHtml(x) + '</li>').join('') + '</ul></section>' : '';
  return '<div class="brief-lead"><small>' + (b.legacy ? '기존 리포트 발췌' : '시청 전 1분 요약') + ' · 영상 발행 당시 기준</small><p>' + escapeHtml(b.lead) + '</p></div>' +
    (renderIssues(b) || group('영상 내용 · 이슈별 요약', b.topics)) + group(b.legacy ? '관련 시장 · 원문 발췌' : '시장 연결 · 한국 투자자 관점', b.market) +
    group('투자 판단 체크포인트', b.checks) + group('영상에서 확인할 질문', b.watch);
}
