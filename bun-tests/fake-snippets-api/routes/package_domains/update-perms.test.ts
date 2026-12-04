import { getTestServer } from "bun-tests/fake-snippets-api/fixtures/get-test-server"
import { expect, test } from "bun:test"

test("update package domain returns 403 for non-owner", async () => {
  const { axios, jane_axios } = await getTestServer()

  const packageRes = await axios.post("/api/packages/create", {
    name: "testuser/perm-update-pkg",
    description: "Test",
  })
  const pkg = packageRes.data.package

  const createRes = await axios.post("/api/package_domains/create", {
    points_to: "package",
    package_id: pkg.package_id,
    fully_qualified_domain_name: "perm-update-test.tscircuit.app",
  })
  const domain = createRes.data.package_domain

  try {
    await jane_axios.post("/api/package_domains/update", {
      package_domain_id: domain.package_domain_id,
      default_main_component_path: "/src/hacked.tsx",
    })
    throw new Error("Expected request to fail")
  } catch (error: any) {
    expect(error.status).toBe(403)
    expect(error.data.error.error_code).toBe("forbidden")
  }
})

test("update package domain returns 403 when repointing owned domain to another user's package", async () => {
  const { axios, jane_axios, db } = await getTestServer()

  const alicePkgRes = await axios.post("/api/packages/create", {
    name: "testuser/target-perm-pkg",
    description: "Alice package",
  })
  const alicePkg = alicePkgRes.data.package

  const aliceReleaseRes = await axios.post("/api/package_releases/create", {
    package_id: alicePkg.package_id,
    version: "1.0.0",
    is_latest: true,
  })
  const aliceRelease = aliceReleaseRes.data.package_release

  const aliceBuild = db.addPackageBuild({
    package_release_id: aliceRelease.package_release_id,
    created_at: new Date().toISOString(),
    transpilation_logs: [],
    circuit_json_build_logs: [],
    build_error_last_updated_at: new Date().toISOString(),
  })

  const janePkgRes = await jane_axios.post("/api/packages/create", {
    name: "jane/owned-domain-pkg",
    description: "Jane package",
  })
  const janePkg = janePkgRes.data.package

  const janeDomainRes = await jane_axios.post("/api/package_domains/create", {
    points_to: "package",
    package_id: janePkg.package_id,
    fully_qualified_domain_name: "jane-owned.tscircuit.app",
  })
  const janeDomain = janeDomainRes.data.package_domain

  try {
    await jane_axios.post("/api/package_domains/update", {
      package_domain_id: janeDomain.package_domain_id,
      points_to: "package",
      package_id: alicePkg.package_id,
    })
    throw new Error("Expected request to fail")
  } catch (error: any) {
    expect(error.status).toBe(403)
    expect(error.data.error.error_code).toBe("forbidden")
  }

  try {
    await jane_axios.post("/api/package_domains/update", {
      package_domain_id: janeDomain.package_domain_id,
      points_to: "package_release",
      package_release_id: aliceRelease.package_release_id,
    })
    throw new Error("Expected request to fail")
  } catch (error: any) {
    expect(error.status).toBe(403)
    expect(error.data.error.error_code).toBe("forbidden")
  }

  try {
    await jane_axios.post("/api/package_domains/update", {
      package_domain_id: janeDomain.package_domain_id,
      points_to: "package_build",
      package_build_id: aliceBuild.package_build_id,
    })
    throw new Error("Expected request to fail")
  } catch (error: any) {
    expect(error.status).toBe(403)
    expect(error.data.error.error_code).toBe("forbidden")
  }

  try {
    await jane_axios.post("/api/package_domains/update", {
      package_domain_id: janeDomain.package_domain_id,
      points_to: "package_release_with_tag",
      package_id: alicePkg.package_id,
      tag: "latest",
    })
    throw new Error("Expected request to fail")
  } catch (error: any) {
    expect(error.status).toBe(403)
    expect(error.data.error.error_code).toBe("forbidden")
  }

  const unchangedRes = await jane_axios.post("/api/package_domains/get", {
    package_domain_id: janeDomain.package_domain_id,
  })
  expect(unchangedRes.data.package_domain.package_id).toBe(janePkg.package_id)
})
