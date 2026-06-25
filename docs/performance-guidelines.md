# Performance Guidelines & SLA: CVForge

This document establishes performance standards, optimization methods, and latency limits for CVForge.

---

## 1. Key Performance Indicators (KPIs)
CVForge commits to the following frontend Core Web Vitals and backend API SLA targets:

| Metric | Target | Description |
| :--- | :--- | :--- |
| **LCP (Largest Contentful Paint)** | < 1.5 Seconds | Time to render the main layout editor workspace view. |
| **INP (Interaction to Next Paint)** | < 100 Milliseconds | Visual UI responsiveness when moving margin/font size sliders. |
| **CLS (Cumulative Layout Shift)** | < 0.05 | Visual stability, preventing text shifting during template load. |
| **API Response Time (CRUD)** | < 200 Milliseconds | Time to fetch or save resume JSON files. |
| **Document Export Latency (PDF)** | < 2.0 Seconds | Duration from export request to binary stream start. |

---

## 2. Frontend Optimizations

### A. Lazy Loading & Dynamic Imports
Heavy UI components must be lazily imported to reduce the initial JavaScript bundle size. The profile photo crop module uses high-density canvas rendering libraries and must only be loaded when the user explicitly triggers an upload:

```typescript
import dynamic from 'next/dynamic';

// Image cropper loaded dynamically only when modal is active
const ImageCropperModal = dynamic(
  () => import('@/components/profile-photo/ImageCropperModal'),
  { loading: () => <Spinner />, ssr: false }
);
```

### B. Image & Asset Customizations
* **Profile Photo Conversions**: Convert uploaded PNG/JPG profile photos client-side to optimized WebP formats at a maximum resolution of 400x400 pixels before uploading to storage.
* **Next.js Font Optimization**: Use `next/font` to pre-fetch and load typography styles (Inter, Calibri) directly at build time to prevent Flash of Unstyled Text (FOUT):
  ```typescript
  import { Inter } from 'next/font/google';
  const inter = Inter({ subsets: ['latin'], display: 'swap' });
  ```

---

## 3. High-Density Document Rendering Optimization
Generating multi-page PDFs client-side can cause main-thread freezing. Follow these rules to keep the UI responsive:
* **Offload Complex Work**: Use HTML5 Web Workers to run heavy parsing operations (e.g. docx parser binary arrays extraction) in background threads.
* **Efficient Preview Updates**: Debounce the Zustand store update calls during rapid appearance slider movements. Trigger calculations after the user stops sliding (e.g., delay 250ms):
  ```typescript
  const debouncedUpdate = useMemo(
    () => debounce((val) => updateAppearanceSettings(val), 250),
    []
  );
  ```

---

## 4. Database Query Profiling
Prisma models must be structured to prevent N+1 query patterns:
* **Select Specific Fields**: Avoid pulling large Json segments when loading workspace dashboards:
  ```typescript
  // Efficient query
  const resumes = await prisma.cV.findMany({
    where: { workspaceId },
    select: { id: true, title: true, updatedAt: true }
  });
  ```
* **Define Database Indexes**: Add indexing keys to database schemas for frequent lookups:
  ```prisma
  model CV {
    id          String   @id @default(uuid())
    workspaceId String
    // Indexing workspaceId accelerates resume lookups
    @@index([workspaceId])
  }
  ```

---

## 5. Caching Strategy
```
+-------------+      Cache Hit (5ms)      +---------------+
|   Client    |-------------------------->| Edge Vercel   |
|  Browser    |<--------------------------|   CDN Cache   |
+------+------+                           +---------------+
       | Cache Miss
       v
+------+------+      Cache Hit (25ms)     +---------------+
| Next.js API |-------------------------->|  Redis Cache  |
|   Server    |<--------------------------| (Active CVs)  |
+------+------+                           +---------------+
       | Cache Miss
       v
+------+------+
| PostgreSQL  |
| Database    |
+-------------+
```

* **Edge CDN**: Cache public CV preview pages at Vercel edge routers. Set cache headers: `s-maxage=60, stale-while-revalidate=600`.
* **Redis Store**: Cache generated resume DOCX outputs and processed AI evaluations inside an Upstash Redis store with a 24-hour expiration rule.
