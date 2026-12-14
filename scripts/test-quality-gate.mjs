/**
 * Automated unit tests for MQTech Content Quality Gate v1.0
 * Verifies true positives (Critical Fails), safe-context negations (zero false positives),
 * and warning triggers. Run with: node --experimental-strip-types scripts/test-quality-gate.mjs
 */
import assert from "node:assert/strict";
import { evaluateContentQualityGate } from "../src/lib/content-quality-gate.ts";

const cases = [
  {
    name: "TP-01: Blocks RpcAuthnLevelPrivacyEnabled = 0 without warning/backup",
    input: { content: "Mở Registry và tạo RpcAuthnLevelPrivacyEnabled = 0 để sửa lỗi máy in." },
    expectStatus: "BLOCKED",
    expectId: "cf-registry-rpc-privacy",
  },
  {
    name: "TN-01: Allows RpcAuthnLevelPrivacyEnabled = 0 ONLY when security warning & backup present",
    input: {
      content:
        "Cảnh báo bảo mật: Không khuyến nghị đặt RpcAuthnLevelPrivacyEnabled = 0 làm mặc định. Trước khi chỉnh cần sao lưu Export Registry và ghi cách khôi phục.",
    },
    expectNotId: "cf-registry-rpc-privacy",
  },
  {
    name: "TP-02: Blocks absolute 'bảo toàn 100% dữ liệu'",
    input: { content: "MQTech cam kết bảo toàn 100% dữ liệu khi cài Windows." },
    expectStatus: "BLOCKED",
    expectId: "cf-data-100",
  },
  {
    name: "TN-02: Allows negated 'không cam kết bảo toàn 100% dữ liệu'",
    input: { content: "MQTech không cam kết bảo toàn 100% dữ liệu khi ổ cứng đã bad sector." },
    expectNotId: "cf-data-100",
  },
  {
    name: "TP-03: Blocks commercial Office free claim",
    input: { content: "Cài Windows tặng kèm Microsoft Office 2021 miễn phí trọn đời." },
    expectStatus: "BLOCKED",
    expectId: "cf-software-license",
  },
  {
    name: "TN-03: Allows LibreOffice, FAQ negation, licensed Office & Microsoft 365 Online",
    input: {
      content:
        "Dùng LibreOffice miễn phí hợp pháp. Cài Windows có kèm Microsoft Office miễn phí không? Không. Tiện ích miễn phí & hỗ trợ cài Office theo giấy phép khách hoặc dùng lựa chọn miễn phí chính thống như Microsoft 365 Online.",
    },
    expectNotId: "cf-software-license",
  },
  {
    name: "TP-04: Blocks arrival time 'có mặt 15 phút' / '15-20 phút'",
    input: { content: "Kỹ thuật viên có mặt tận nơi sau 15 - 20 phút tại BMT." },
    expectStatus: "BLOCKED",
    expectId: "cf-arrival-claim",
  },
  {
    name: "TN-04: Allows repair/install duration 'Lắp RAM thường mất 15 – 20 phút'",
    input: { content: "Lắp RAM thường mất 15 – 20 phút tại cửa hàng." },
    expectNotId: "cf-arrival-claim",
  },
  {
    name: "TP-05: Blocks leaked internal Registry code BF-13 / NEEDS_CONFIRMATION",
    input: { content: "Minh bạch bản quyền (BF-13): Khách cần có giấy phép hợp lệ." },
    expectStatus: "BLOCKED",
    expectId: "cf-internal-code-leak",
  },
  {
    name: "TP-06: Blocks MacBook battery 6-12 months warranty conflict",
    input: { content: "Thay pin MacBook tại MQTech bảo hành 6 - 12 tháng." },
    expectStatus: "BLOCKED",
    expectId: "cf-macbook-warranty",
  },
  {
    name: "TP-07: Blocks thermal blanket claim 10-20°C",
    input: { content: "Thay keo MX-6 giúp hạ nhiệt ngay 10 - 20°C cho mọi laptop." },
    expectStatus: "BLOCKED",
    expectId: "cf-thermal-absolute",
  },
  {
    name: "W-01: Warns when Thành Nhất / Ea Kao mentioned without BF-17 disclaimer",
    input: { content: "Hỗ trợ sửa tận nhà tại Phường Tân Lập và Phường Thành Nhất." },
    expectStatus: "REVIEW",
    expectId: "wg-suburban-service",
  },
  {
    name: "CLEAN: Ready status for clean compliant post",
    input: {
      title: "Hướng dẫn kiểm tra pin laptop Dell",
      content:
        "Kỹ thuật viên hỗ trợ tận nhà tại 3 phường Tân Lập, Tân An, Buôn Ma Thuột; chưa hỗ trợ tận nhà tại Phường Thành Nhất. Bảo hành pin 3 - 6 tháng.",
      coverImage: "https://pub-8f46fe59275e4d4b855b78b9a8720dfa.r2.dev/mqtech/sample.webp",
    },
    expectStatus: "READY",
  },
];

let passed = 0;
for (const tc of cases) {
  const report = evaluateContentQualityGate(tc.input);
  const allIds = [...report.criticalFails, ...report.warnings].map((f) => f.id);
  if (tc.expectStatus) {
    assert.equal(
      report.status,
      tc.expectStatus,
      `[${tc.name}] expected status ${tc.expectStatus}, got ${report.status} (ids: ${allIds.join(",")})`
    );
  }
  if (tc.expectId) {
    assert.ok(
      allIds.includes(tc.expectId),
      `[${tc.name}] expected finding ${tc.expectId}, got [${allIds.join(",")}]`
    );
  }
  if (tc.expectNotId) {
    assert.ok(
      !allIds.includes(tc.expectNotId),
      `[${tc.name}] unexpected false positive ${tc.expectNotId}`
    );
  }
  passed += 1;
}

console.log(`QUALITY_GATE_TESTS_PASSED: ${passed}/${cases.length}`);
