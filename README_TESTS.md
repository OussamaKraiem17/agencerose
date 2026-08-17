# Tests frontend

Les tests frontend utilisent Vitest, Testing Library et MSW. Les tests vérifient des comportements utilisateur ou des contrats HTTP; ils n'utilisent pas de snapshots de composants.

```bash
npm test       # exécution locale, une fois
npm run test:ci # exécution CI avec rapport de couverture V8
```

Le helper `test/support/render.tsx` fournit un `QueryClient` isolé et un routeur TanStack en mémoire. Les handlers MSW sont déclarés par test afin que les scénarios restent explicites.
