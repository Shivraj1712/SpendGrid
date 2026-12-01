.PHONY : tidy air

tidy:	
	cd backend && go mod tidy

server:
	cd backend && air