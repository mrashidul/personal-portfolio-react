import { defineConfig } from 'vite';
import { resolve } from 'node:path';
const pages = ['index','resume','projects','project-details','research','blog','article','privacy','404'];
export default defineConfig({base:'/personal-portfolio-react/',build:{outDir:'docs',rollupOptions:{input:Object.fromEntries(pages.map(page=>[page,resolve(import.meta.dirname,`${page}.html`)]))}}});
