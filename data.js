/* 2027 대학 입학 도우미 — 내장 데이터
 *
 * 1) 전년도(2026학년도) 정시 70% 컷 · 모집인원
 *    - 출처: 각 대학이 대입정보포털 '어디가'(한국대학교육협의회)에 공개한 2026학년도
 *      정시(수능위주) 입시결과의 백분위 70% 컷. 2026-12 기준 공개값을 정리했습니다.
 *    - 값은 대학이 공시한 '수능 백분위 70% 컷'(국·수·탐 평균, 정수 표기)입니다.
 * 2) 학기 등록금(만 원)
 *    - 출처: 2026년 4월 대학정보공시(대학알리미) 계열별·대학별 평균 등록금을 2로 나눈 값.
 *    - 서울 주요 11개교는 계열별 공시값, 그 밖의 대학은 대학 평균값을 적용했습니다.
 *      학과별 실제 고지액과 다를 수 있어 계산기에서 직접 고칠 수 있습니다.
 */

const APP_DATA = {
  updated: '2026-12',
  universities: {
    snu:      { name: '서울대학교',        region: '서울',     type: '국립', tuition: 304.6, site: 'https://admission.snu.ac.kr' },
    yonsei:   { name: '연세대학교',        region: '서울',     type: '사립', tuition: 487.3, site: '' },
    korea:    { name: '고려대학교',        region: '서울',     type: '사립', tuition: 456.3, site: 'https://oku.korea.ac.kr' },
    sogang:   { name: '서강대학교',        region: '서울',     type: '사립', tuition: 434.9, site: '' },
    skku:     { name: '성균관대학교',      region: '서울',     type: '사립', tuition: 457.3, site: 'https://admission.skku.edu' },
    hanyang:  { name: '한양대학교',        region: '서울',     type: '사립', tuition: 464.3, site: 'https://go.hanyang.ac.kr' },
    cau:      { name: '중앙대학교',        region: '서울',     type: '사립', tuition: 439.8, site: 'https://admission.cau.ac.kr' },
    khu:      { name: '경희대학교',        region: '서울',     type: '사립', tuition: 435.0, site: '' },
    uos:      { name: '서울시립대학교',    region: '서울',     type: '국립', tuition: 126.5, site: '' },
    ewha:     { name: '이화여자대학교',    region: '서울',     type: '사립', tuition: 465.6, site: 'https://admission.ewha.ac.kr' },
    konkuk:   { name: '건국대학교',        region: '서울',     type: '사립', tuition: 446.8, site: 'https://enter.konkuk.ac.kr' },
    dongguk:  { name: '동국대학교',        region: '서울',     type: '사립', tuition: 428.0, site: 'https://ipsi.dongguk.edu' },
    gukmin:   { name: '국민대학교',        region: '서울',     type: '사립', tuition: 430.8, site: 'https://admission.kookmin.ac.kr' },
    sungsil:  { name: '숭실대학교',        region: '서울',     type: '사립', tuition: 432.2, site: 'https://admission.ssu.ac.kr' },
    sejong:   { name: '세종대학교',        region: '서울',     type: '사립', tuition: 432.6, site: '' },
    gwangun:  { name: '광운대학교',        region: '서울',     type: '사립', tuition: 429.8, site: '' },
    sookmyung:{ name: '숙명여자대학교',    region: '서울',     type: '사립', tuition: 441.3, site: 'https://admission.sookmyung.ac.kr' },
    hongik:   { name: '홍익대학교',        region: '서울',     type: '사립', tuition: 457.6, site: 'https://admission.hongik.ac.kr' },
    seoultech:{ name: '서울과학기술대학교', region: '서울',    type: '국립', tuition: 274.7, site: 'https://admission.seoultech.ac.kr' },

    aju:      { name: '아주대학교',        region: '경기·인천', type: '사립', tuition: 454.7, site: '' },
    inha:     { name: '인하대학교',        region: '경기·인천', type: '사립', tuition: 424.5, site: '' },
    inu:      { name: '인천대학교',        region: '경기·인천', type: '국립', tuition: 232.5, site: 'https://admission.inu.ac.kr' },
    kyonggi:  { name: '경기대학교',        region: '경기·인천', type: '사립', tuition: 400.2, site: '' },
    dankook:  { name: '단국대학교',        region: '경기·인천', type: '사립', tuition: 442.1, site: 'https://ipsi.dankook.ac.kr' },
    mju:      { name: '명지대학교',        region: '경기·인천', type: '사립', tuition: 439.7, site: '' },
    erica:    { name: '한양대학교(ERICA)', region: '경기·인천', type: '사립', tuition: 464.3, site: 'https://go.hanyang.ac.kr' },

    pusan:    { name: '부산대학교',        region: '지방', type: '국립', tuition: 225.7, site: '' },
    knu:      { name: '경북대학교',        region: '지방', type: '국립', tuition: 226.2, site: 'https://ipsi.knu.ac.kr' },
    cbnu:     { name: '충북대학교',        region: '지방', type: '국립', tuition: 215.3, site: 'https://ipsi.chungbuk.ac.kr' },
    cnu:      { name: '충남대학교',        region: '지방', type: '국립', tuition: 220.1, site: '' },
    jbnu:     { name: '전북대학교',        region: '지방', type: '국립', tuition: 223.1, site: 'https://enter.jbnu.ac.kr' },
    jnu:      { name: '전남대학교',        region: '지방', type: '국립', tuition: 209.9, site: 'https://admission.jnu.ac.kr' },
    kangwon:  { name: '강원대학교',        region: '지방', type: '국립', tuition: 211.6, site: 'https://admission.kangwon.ac.kr' },
    jejunu:   { name: '제주대학교',        region: '지방', type: '국립', tuition: 203.0, site: '' },
    gnu:      { name: '경상국립대학교',    region: '지방', type: '국립', tuition: 204.8, site: '' },
    changwon: { name: '국립창원대학교',    region: '지방', type: '국립', tuition: 188.4, site: '' },
    pknu:     { name: '국립부경대학교',    region: '지방', type: '국립', tuition: 202.5, site: '' },
    kongju:   { name: '국립공주대학교',    region: '지방', type: '국립', tuition: 192.9, site: '' }
  },

  /* u: 대학 키, dept: 모집단위, cut: 전년도 70% 컷(백분위), quota: 모집인원,
     cat: 계열, tuition: 학기 등록금(만 원) */
  programs: [
    { u: 'snu',      dept: '경영대학',                    cut: 97, quota: 54,  cat: '인문', tuition: 251.7 },
    { u: 'snu',      dept: '컴퓨터공학부',                cut: 94, quota: 38,  cat: '공학', tuition: 311.4 },
    { u: 'snu',      dept: '전기·정보공학부',             cut: 97, quota: 53,  cat: '공학', tuition: 311.4 },
    { u: 'yonsei',   dept: '경영학과',                    cut: 92, quota: 118, cat: '인문', tuition: 461.2 },
    { u: 'yonsei',   dept: '전기전자공학부',              cut: 95, quota: 69,  cat: '공학', tuition: 532.6 },
    { u: 'korea',    dept: '경영대학',                    cut: 95, quota: 78,  cat: '인문', tuition: 391.4 },
    { u: 'korea',    dept: '컴퓨터학과',                  cut: 96, quota: 43,  cat: '공학', tuition: 525.1 },
    { u: 'korea',    dept: '미디어학부',                  cut: 94, quota: 12,  cat: '인문', tuition: 391.4 },
    { u: 'sogang',   dept: '경영학부(경영학전공)',        cut: 92, quota: 87,  cat: '인문', tuition: 394.8 },
    { u: 'sogang',   dept: '컴퓨터공학과',                cut: 95, quota: 33,  cat: '공학', tuition: 507.3 },
    { u: 'sogang',   dept: '경제학과',                    cut: 88, quota: 54,  cat: '인문', tuition: 394.8 },
    { u: 'skku',     dept: '경영학과',                    cut: 95, quota: 90,  cat: '인문', tuition: 417.2 },
    { u: 'skku',     dept: '소프트웨어학과',              cut: 95, quota: 27,  cat: '공학', tuition: 493.1 },
    { u: 'skku',     dept: '전자전기공학부',              cut: 95, quota: 83,  cat: '공학', tuition: 493.1 },
    { u: 'hanyang',  dept: '기계공학부',                  cut: 95, quota: 65,  cat: '공학', tuition: 505.3 },
    { u: 'hanyang',  dept: '경영학부',                    cut: 92, quota: 72,  cat: '인문', tuition: 383.0 },
    { u: 'hanyang',  dept: '컴퓨터소프트웨어학부',        cut: 93, quota: 69,  cat: '공학', tuition: 505.3 },
    { u: 'hanyang',  dept: '연극영화학과(연기)',          cut: 77, quota: 14,  cat: '예체능', tuition: 502.4 },
    { u: 'cau',      dept: '경영학부(경영학전공)',        cut: 92, quota: 213, cat: '인문', tuition: 368.8 },
    { u: 'cau',      dept: '소프트웨어학부',              cut: 93, quota: 82,  cat: '공학', tuition: 488.4 },
    { u: 'cau',      dept: '미디어커뮤니케이션학부',      cut: 93, quota: 24,  cat: '인문', tuition: 368.8 },
    { u: 'khu',      dept: '컴퓨터공학과',                cut: 89, quota: 44,  cat: '공학', tuition: 465.2 },
    { u: 'khu',      dept: '경영회계계열',                cut: 90, quota: 115, cat: '인문', tuition: 353.4 },
    { u: 'khu',      dept: '간호학과',                    cut: 89, quota: 39,  cat: '자연', tuition: 467.7 },
    { u: 'uos',      dept: '경영학부',                    cut: 86, quota: 68,  cat: '인문', tuition: 108.5 },
    { u: 'uos',      dept: '컴퓨터과학부',                cut: 92, quota: 21,  cat: '공학', tuition: 142.4 },
    { u: 'uos',      dept: '전자전기컴퓨터공학부',        cut: 90, quota: 54,  cat: '공학', tuition: 142.4 },
    { u: 'ewha',     dept: '인문계열',                    cut: 91, quota: 192, cat: '인문', tuition: 404.3 },
    { u: 'ewha',     dept: '자연계열',                    cut: 90, quota: 151, cat: '자연', tuition: 495.4 },
    { u: 'ewha',     dept: '서양화전공',                  cut: 87, quota: 35,  cat: '예체능', tuition: 529.9 },
    { u: 'konkuk',   dept: '컴퓨터공학부',                cut: 90, quota: 49,  cat: '공학', tuition: 446.8 },
    { u: 'konkuk',   dept: '경영학과',                    cut: 86, quota: 67,  cat: '인문', tuition: 446.8 },
    { u: 'dongguk',  dept: '경영대학(광역화 모집단위)',   cut: 85, quota: 102, cat: '인문', tuition: 428.0 },
    { u: 'dongguk',  dept: '컴퓨터·AI학부',              cut: 88, quota: 74,  cat: '공학', tuition: 428.0 },
    { u: 'gukmin',   dept: '경영학전공',                  cut: 87, quota: 28,  cat: '인문', tuition: 430.8 },
    { u: 'gukmin',   dept: '소프트웨어학부',              cut: 82, quota: 15,  cat: '공학', tuition: 430.8 },
    { u: 'gukmin',   dept: '시각디자인학과',              cut: 91, quota: 9,   cat: '예체능', tuition: 430.8 },
    { u: 'sungsil',  dept: '경영학부',                    cut: 87, quota: 42,  cat: '인문', tuition: 432.2 },
    { u: 'sungsil',  dept: '컴퓨터학부',                  cut: 90, quota: 20,  cat: '공학', tuition: 432.2 },
    { u: 'sungsil',  dept: 'AI소프트웨어학부',            cut: 88, quota: 74,  cat: '공학', tuition: 432.2 },
    { u: 'sejong',   dept: '인문사회계열',                cut: 84, quota: 100, cat: '인문', tuition: 432.6 },
    { u: 'sejong',   dept: '공과계열',                    cut: 85, quota: 170, cat: '공학', tuition: 432.6 },
    { u: 'sejong',   dept: '콘텐츠소프트웨어학과',        cut: 86, quota: 7,   cat: '공학', tuition: 432.6 },
    { u: 'gwangun',  dept: '소프트웨어학부',              cut: 84, quota: 14,  cat: '공학', tuition: 429.8 },
    { u: 'gwangun',  dept: '경영학부 경영학전공',         cut: 85, quota: 21,  cat: '인문', tuition: 429.8 },
    { u: 'sookmyung',dept: '경영학부',                    cut: 84, quota: 39,  cat: '인문', tuition: 441.3 },
    { u: 'sookmyung',dept: '컴퓨터과학전공',              cut: 86, quota: 11,  cat: '공학', tuition: 441.3 },
    { u: 'hongik',   dept: '컴퓨터공학과',                cut: 91, quota: 62,  cat: '공학', tuition: 457.6 },
    { u: 'hongik',   dept: '경영학부',                    cut: 89, quota: 122, cat: '인문', tuition: 457.6 },
    { u: 'seoultech',dept: '컴퓨터공학과',                cut: 88, quota: 31,  cat: '공학', tuition: 274.7 },
    { u: 'seoultech',dept: '전기정보공학과',              cut: 88, quota: 31,  cat: '공학', tuition: 274.7 },
    { u: 'seoultech',dept: '경영학과(경영학전공)',        cut: 86, quota: 11,  cat: '인문', tuition: 274.7 },

    { u: 'aju',      dept: '소프트웨어학과',              cut: 87, quota: 12,  cat: '공학', tuition: 454.7 },
    { u: 'aju',      dept: '경영학과',                    cut: 86, quota: 24,  cat: '인문', tuition: 454.7 },
    { u: 'aju',      dept: '간호학과',                    cut: 87, quota: 22,  cat: '자연', tuition: 454.7 },
    { u: 'inha',     dept: '컴퓨터공학과',                cut: 81, quota: 63,  cat: '공학', tuition: 424.5 },
    { u: 'inha',     dept: '전기전자공학부',              cut: 89, quota: 38,  cat: '공학', tuition: 424.5 },
    { u: 'inha',     dept: '경영학과',                    cut: 82, quota: 16,  cat: '인문', tuition: 424.5 },
    { u: 'inu',      dept: '컴퓨터공학부',                cut: 83, quota: 33,  cat: '공학', tuition: 232.5 },
    { u: 'inu',      dept: '경영학부',                    cut: 82, quota: 30,  cat: '인문', tuition: 232.5 },
    { u: 'kyonggi',  dept: '경영학부',                    cut: 81, quota: 79,  cat: '인문', tuition: 400.2 },
    { u: 'kyonggi',  dept: 'AI컴퓨터공학부',              cut: 75, quota: 80,  cat: '공학', tuition: 400.2 },
    { u: 'dankook',  dept: '컴퓨터공학과',                cut: 85, quota: 12,  cat: '공학', tuition: 442.1 },
    { u: 'dankook',  dept: '경영학부',                    cut: 82, quota: 57,  cat: '인문', tuition: 442.1 },
    { u: 'mju',      dept: '반도체·ICT대학',              cut: 82, quota: 138, cat: '공학', tuition: 439.7 },
    { u: 'mju',      dept: '스마트시스템공과대학',        cut: 82, quota: 107, cat: '공학', tuition: 439.7 },
    { u: 'erica',    dept: '컴퓨터전공',                  cut: 82, quota: 28,  cat: '공학', tuition: 464.3 },
    { u: 'erica',    dept: '경영학부',                    cut: 81, quota: 39,  cat: '인문', tuition: 464.3 },

    { u: 'pusan',    dept: '정보컴퓨터공학부 컴퓨터공학전공', cut: 79, quota: 28, cat: '공학', tuition: 225.7 },
    { u: 'pusan',    dept: '경영학과',                    cut: 85, quota: 86,  cat: '인문', tuition: 225.7 },
    { u: 'knu',      dept: '컴퓨터학부(심화컴퓨팅전공)',  cut: 84, quota: 22,  cat: '공학', tuition: 226.2 },
    { u: 'knu',      dept: '경영학부',                    cut: 82, quota: 38,  cat: '인문', tuition: 226.2 },
    { u: 'cbnu',     dept: '소프트웨어학부',              cut: 73, quota: 13,  cat: '공학', tuition: 215.3 },
    { u: 'cbnu',     dept: '경영학부',                    cut: 74, quota: 28,  cat: '인문', tuition: 215.3 },
    { u: 'cbnu',     dept: '간호학과',                    cut: 84, quota: 11,  cat: '자연', tuition: 215.3 },
    { u: 'cnu',      dept: '컴퓨터인공지능학부',          cut: 83, quota: 40,  cat: '공학', tuition: 220.1 },
    { u: 'cnu',      dept: '경영학부',                    cut: 85, quota: 45,  cat: '인문', tuition: 220.1 },
    { u: 'jbnu',     dept: '간호학과',                    cut: 81, quota: 38,  cat: '자연', tuition: 223.1 },
    { u: 'jbnu',     dept: '공학계열 1',                  cut: 71, quota: 265, cat: '공학', tuition: 223.1 },
    { u: 'jbnu',     dept: '경상계열',                    cut: 75, quota: 92,  cat: '인문', tuition: 223.1 },
    { u: 'jnu',      dept: '전자컴퓨터공학부',            cut: 69, quota: 55,  cat: '공학', tuition: 209.9 },
    { u: 'jnu',      dept: '경영학부',                    cut: 75, quota: 58,  cat: '인문', tuition: 209.9 },
    { u: 'kangwon',  dept: '컴퓨터공학과',                cut: 67, quota: 33,  cat: '공학', tuition: 211.6 },
    { u: 'kangwon',  dept: '경영·회계학부',               cut: 77, quota: 52,  cat: '인문', tuition: 211.6 },
    { u: 'jejunu',   dept: '컴퓨터공학과',                cut: 69, quota: 11,  cat: '공학', tuition: 203.0 },
    { u: 'jejunu',   dept: '경영학과',                    cut: 69, quota: 17,  cat: '인문', tuition: 203.0 },
    { u: 'gnu',      dept: '컴퓨터공학부',                cut: 70, quota: 33,  cat: '공학', tuition: 204.8 },
    { u: 'gnu',      dept: '경영학부',                    cut: 69, quota: 29,  cat: '인문', tuition: 204.8 },
    { u: 'changwon', dept: '컴퓨터공학과',                cut: 63, quota: 12,  cat: '공학', tuition: 188.4 },
    { u: 'changwon', dept: '경영학과',                    cut: 64, quota: 9,   cat: '인문', tuition: 188.4 },
    { u: 'pknu',     dept: '컴퓨터공학전공',              cut: 71, quota: 23,  cat: '공학', tuition: 202.5 },
    { u: 'pknu',     dept: '경영학부',                    cut: 71, quota: 24,  cat: '인문', tuition: 202.5 },
    { u: 'kongju',   dept: '컴퓨터공학과',                cut: 75, quota: 10,  cat: '공학', tuition: 192.9 },
    { u: 'kongju',   dept: '행정학과',                    cut: 63, quota: 5,   cat: '인문', tuition: 192.9 }
  ],

  /* 2027학년도 국가장학금 Ⅰ유형·다자녀 지원 단가 (학기당, 만 원) */
  grants: {
    general:  { 기초: 'full', 가: 300,   나: 220,   다: 180,   라: 50,    마: 0 },
    multi12:  { 기초: 'full', 가: 305,   나: 252.5, 다: 232.5, 라: 67.5,  마: 0 },
    multi3:   { 기초: 'full', 가: 'full', 나: 'full', 다: 'full', 라: 100, 마: 0 }
  },

  /* 학자금 지원구간 간이 추정 경계값 (월 소득인정액, 만 원) */
  bandCuts: { 가: 485, 나: 901, 다: 1386, 라: 2079 },

  /* 체크리스트 기본 항목 */
  defaultChecklist: [
    { id: 'd1', title: '부모님(가구원) 정보제공 동의', meta: '한국장학재단 홈페이지·앱에서 가구원 동의' },
    { id: 'd2', title: '국가장학금 1차 신청', meta: '학기 시작 전 1차 신청 기간에 신청 · 일정은 재단 공지 확인' },
    { id: 'd3', title: '서류제출 생략 여부 확인', meta: '지원구간 확인 후 서류 제출 대상인지 확인' },
    { id: 'd4', title: '학자금 지원구간 결과 확인', meta: '2027년부터 가~마 5구간 · 통지 시 확인' },
    { id: 'd5', title: '대학 기숙사·주거 신청 확인', meta: '합격자 안내문의 신청 기간 확인' },
    { id: 'd6', title: '교내·신입생 장학금 확인', meta: '성적·지역 장학금, 추가 감면 여부 확인' },
    { id: 'd7', title: '등록금 고지서 확인·납부', meta: '납부 기간과 최종 금액 확인' }
  ]
};

/* 전역 참조용 (app.js에서 window.APP_DATA로 접근) */
window.APP_DATA = APP_DATA;
