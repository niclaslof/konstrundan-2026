# Konstrundan – ÖSKG
#   make dev                              startar utvecklingsservern
#   make build                            produktionsbygge
#   make data XLSX=<lista.xlsx> BILDER=<mapp>   läser in ÖSKG:s lista och bilder

.PHONY: dev build lint data

dev:
	npm run dev

build:
	npm run build

lint:
	npm run lint

data:
	python scripts/import_oskg_2027.py "$(XLSX)" "$(BILDER)"
