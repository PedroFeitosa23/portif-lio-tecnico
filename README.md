# Portfólio Interativo Espacial — Pedro André Feitosa (v2)

Aplicação web interativa desenvolvida em **React**, **TypeScript** e **Three.js (`@react-three/fiber`)**, estruturada como um sistema orbital cinematográfico onde cada corpo celeste representa um domínio profissional.

## Refinamentos Implementados

1. **Texturas Detalhadas, Iluminação Física & Aparência 3D:**
   - Geração procedural de mapas de albedo (`768x384`), mapas normais tangentes (`normalMap` via gradientes Sobel) e mapas de rugosidade (`roughnessMap`).
   - Iluminação pontual centrada no Sol combinada com *tone mapping* ACES Filmic para produzir terminadores reais de dia e noite.
   - Shader GLSL analítico nos anéis planetários projetando a sombra real do planeta sobre os anéis e divisões de Cassini/Encke.
2. **Profundidade, Partículas Discretas & Atmosfera Cinematográfica:**
   - Cúpula espacial procedural com gradiente obsidiana-azul profundo e faixa galáctica sutil.
   - Três camadas de estrelas ópticas e micro-poeira orbital com paralaxe independente e dispersão atmosférica Fresnel direcional.
3. **Tipografia Refinada, Contraste & Organização Profissional:**
   - Sistema tipográfico editorial combinando `Inter`, `Instrument Serif` (itálico) e `JetBrains Mono` com bordas estruturais de `1px` e alto contraste.
4. **Linhas Orbitais Finas & Movimentos Naturais:**
   - Órbitas elípticas com inclinação espacial real, amortecimento de câmera (`THREE.MathUtils.damp`) e suporte a mouse, toque e teclado.

## Execução Local

```bash
npm install
npm run dev
```

## Build de Produção

```bash
npm run build
npm run preview
```
