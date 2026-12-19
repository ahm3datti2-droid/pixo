/**
 * JSON-LD آمن: بنهرّب «<» عشان أي نص جاي من قاعدة البيانات
 * ما يقدرش يكسر وسم السكربت أو ينفّذ كود.
 */
export default function JsonLd({ data }: { data: object | object[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
