# 📱 Mk피플 (MkPeople) - Official Website

> **We Build Your Mobile Future**  
> 세련되고 트렌디한 모바일 앱 개발 에이전시 **Mk피플**의 공식 랜딩 웹사이트입니다.

[![Netlify Status](https://api.netlify.com/api/v1/badges/mkpeople/deploy-status)](https://mkpeople.netlify.app)
[![Live Demo](https://img.shields.io/badge/Live_Site-mkpeople.netlify.app-00E5FF?style=flat-square&logo=netlify)](https://mkpeople.netlify.app)
[![Tech Stack](https://img.shields.io/badge/Stack-HTML5%20%7C%20CSS3%20%7C%20JS-orange?style=flat-square)](#-기술-스택)

---

## 🌐 라이브 웹사이트
👉 **[https://mkpeople.netlify.app](https://mkpeople.netlify.app)**

---

## ✨ 주요 특징

- **반응형 웹 디자인 (Responsive Design)**: 데스크톱, 태블릿, 모바일 기기 모두에 최적화된 Modern UI/UX
- **모바일 앱 개발 에이전시 서비스 소개**: Mk피플의 핵심 서비스 및 포트폴리오 안내
- **법적 고지 페이지 (`legal.html`)**: 동적으로 불러오는 이용약관(Terms) 및 개인정보처리방침(Privacy Policy) 제공
- **자동 배포 파이프라인 (CI/CD)**: GitHub `main` 브랜치에 코드가 푸시되면 Netlify를 통해 자동으로 실시간 배포

---

## 📁 프로젝트 구조

```text
웹사이트/
├── index.html            # 메인 랜딩 페이지
├── legal.html            # 약관 및 방침 통합 페이지
├── css/
│   └── style.css         # 메인 스타일시트 및 디자인 시스템
├── js/
│   ├── main.js           # 메인 페이지 동적 스크립트
│   └── legal.js          # 약관 데이터 로딩 스크립트
├── legal-data/
│   ├── terms.json        # 이용약관 JSON 데이터
│   └── privacy.json      # 개인정보처리방침 JSON 데이터
├── image/                # 로고 및 이미지 리소스
├── GIT_DEPLOY_GUIDE.md   # Git 및 Netlify 배포 가이드
└── README.md             # 프로젝트 소개 문서
```

---

## 🛠 기술 스택

- **Frontend**: HTML5, Vanilla CSS3, JavaScript (ES6+)
- **Hosting & CD**: Netlify (Automatic Deployment)
- **Version Control**: Git, GitHub (`Walker-DC/website`)

---

## 🚀 로컬 실행 방법

별도의 빌드 과정 없이 웹 브라우저에서 바로 실행할 수 있습니다.

1. 저장소 클론:
   ```bash
   git clone https://github.com/Walker-DC/website.git
   ```
2. 폴더 이동 후 `index.html` 파일을 브라우저로 엽니다.

---

## 🔄 배포 방법

이 프로젝트는 GitHub와 Netlify가 자동 연동되어 있습니다.  
수정사항을 `main` 브랜치에 `push`하면 수 초 내로 자동 배포됩니다.

```bash
git add .
git commit -m "업데이트 내용"
git push origin main
```

자세한 배포 안내는 [GIT_DEPLOY_GUIDE.md](GIT_DEPLOY_GUIDE.md)를 참고하세요.
