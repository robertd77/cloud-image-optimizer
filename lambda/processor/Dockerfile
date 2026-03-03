FROM public.ecr.aws/lambda/nodejs:18

# Copy package files
COPY package.json ./

# Install dependencies
RUN npm install

# Copy function code
COPY index.js ./

# Set Lambda handler
CMD [ "index.handler" ]