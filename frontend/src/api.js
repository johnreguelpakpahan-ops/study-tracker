export async function api(path, method = "GET", body) {
  const token = localStorage.getItem("token");
  const res = await fetch("/api/" + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: "Bearer " + token }),
    },
    body: body && JSON.stringify(body),
  });
  if (res.status === 401 && token) {
    localStorage.clear();
    location.reload();
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw new Error(data ? Object.values(data).flat().join(" ") : "Server bermasalah.");
  return data;
}
