// Package main is a tiny HTTP server that returns 200 OK with an empty body on
// every route. It holds the chaisot.com apex and proves out the
// build → push → deploy loop.
package main

import (
	"log"
	"net/http"
)

func main() {
	http.HandleFunc("/", func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusOK)
	})
	log.Print("listening on :8080")
	log.Fatal(http.ListenAndServe(":8080", nil))
}
