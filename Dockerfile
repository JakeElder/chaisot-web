# build the Go binary (static). Cross-compiles natively to the target arch:
# the build stage runs on BUILDPLATFORM (no QEMU), GOARCH=$TARGETARCH.
# On the amd64 runner this is a native build (no-op cross-compile).
FROM --platform=$BUILDPLATFORM golang:1.23-alpine AS build
ARG TARGETOS=linux
ARG TARGETARCH
WORKDIR /src
COPY go.mod ./
COPY main.go ./
RUN CGO_ENABLED=0 GOOS=$TARGETOS GOARCH=$TARGETARCH go build -trimpath -o /chaisot .

# run it — distroless static, non-root, no shell
FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=build /chaisot /chaisot
ENTRYPOINT ["/chaisot"]
