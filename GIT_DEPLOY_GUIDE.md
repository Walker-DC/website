# Git & Netlify 자동 배포 가이드

본 웹사이트 프로젝트는 **GitHub** 저장소 및 **Netlify**와 연속 배포(Continuous Deployment) 연동이 완료되어 있습니다.

---

## 📌 주요 정보

- **GitHub 저장소**: [https://github.com/Walker-DC/website](https://github.com/Walker-DC/website)
- **Netlify 배포 주소**: [https://mkpeople.netlify.app](https://mkpeople.netlify.app)
- **기본 브랜치**: `main`

---

## 🚀 웹사이트 수정 후 배포하는 방법

코드 수정 후 아래 중 편한 방법으로 GitHub에 푸시(Push)하면, Netlify가 자동으로 몇 초 안에 웹사이트를 업데이트합니다.

### 방법 1: AI 어시스턴트에게 부탁하기 (가장 쉬움)
- 차트에 "웹사이트 변경사항 Git에 올리고 배포해줘"라고 입력합니다.

### 방법 2: 터미널 명령어 사용
VS Code 또는 PowerShell 터미널에서 다음 명령어를 실행합니다:

```powershell
# 1. 변경된 모든 파일 추가
git add .

# 2. 커밋 메시지 작성
git commit -m "수정 내용 작성 (예: 메인페이지 디자인 수정)"

# 3. GitHub로 푸시 (푸시 시 Netlify 자동 배포 시작)
git push origin main
```

### 방법 3: VS Code 소스 제어 (GUI) 이용
1. 좌측 메뉴의 **소스 제어(Source Control)** 탭 (Ctrl + Shift + G) 이동
2. 커밋 메시지 입력 후 **`커밋(Commit)`** 클릭
3. **`동기화(Sync Changes)`** 또는 **`푸시(Push)`** 클릭

---

> 💡 **참고**: GitHub에 `git push`를 완료하면 Netlify에서 자동으로 인식하여 5~10초 내로 `mkpeople.netlify.app` 사이트에 반영됩니다.
