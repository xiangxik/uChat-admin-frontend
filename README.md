# uChat Admin Frontend

一个基于 React 19、TypeScript、Vite 和 Ant Design Pro Components 搭建的多租户后台管理系统界面。

## 当前能力

- 登录页
- Dashboard 仪表盘
- 用户管理
- 角色管理
- 租户管理（仅超级管理员可见）
- 基于角色的菜单与访问控制

## 技术栈

- React 19
- TypeScript 6
- Vite 8
- Ant Design 5
- Ant Design Pro Components
- React Router
- TanStack Query
- Zustand

## 本地运行

```bash
npm install
npm run dev
```

## 生产构建

```bash
npm run build
```

## 演示账号

- 超级管理员：`platform.admin / demo1234`
- 租户超级管理员：`platform.tenant.admin / demo1234`

登录页中可直接切换角色进行界面验证。
